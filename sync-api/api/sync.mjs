import { authorized } from '../access.mjs';
import { get, head, put, BlobPreconditionFailedError } from '@vercel/blob';

const path = 'planner/v1.enc';
const access = 'private';
const tagOK = tag => tag === null || (typeof tag === 'string' && /^[\x21-\x7e]{1,150}$/.test(tag) && !tag.includes('*'));

const conflict = (res, reason) => {
  console.warn('Planner sync conflict', reason);
  return res.status(409).json({error:'version_conflict', reason});
};
export default async function handler(req, res) {
  if (!authorized(req,res)) return;
  const { op, box, tag } = req.body || {};
  if (!tagOK(tag)) return res.status(400).end();
  try {
    if (op === 'read') {
      const file = await get(path, {access, useCache:false, ifNoneMatch:tag ?? undefined});
      if (!file) return res.json({tag:null});
      if (file.statusCode === 304 && tag) return res.json({tag});
      const version = file.blob?.etag;
      if (file.statusCode !== 200 || !version || !tagOK(version) || !file.stream)
        return res.status(503).json({error:'version_unavailable'});
      return res.json({tag:version, box:await new Response(file.stream).text()});
    }
    if (op !== 'write' || typeof box !== 'string' || box.length < 40 ||
        box.length > 4100000 || !/^[A-Za-z0-9+/]+={0,2}$/.test(box)) return res.status(400).end();
    // A missing tag permits creation only. Updates must match the version read.
    // get() exposes the HTTP ETag header. Verify its exact
    // representation against Blob metadata before using the write API.
    // Never substitute a newer version or fall back to an unconditional put.
    let ifMatch = tag;
    if (tag !== null) {
      const metadata = await head(path);
      const stored = metadata.etag;
      if (!stored || !tagOK(stored)) return res.status(503).json({error:'version_unavailable'});
      if (tag !== stored && tag !== '"' + stored + '"' && stored !== '"' + tag + '"') {
        console.warn('Planner version mismatch', {readLength:tag.length, metadataLength:stored.length,
          quotedRead:tag.startsWith('"'), quotedMetadata:stored.startsWith('"'), weakRead:tag.startsWith('W/')});
        return conflict(res,'version_changed');
      }
      ifMatch = stored;
    }
    const result = await put(path, box, {
      access, addRandomSuffix:false, contentType:'application/octet-stream',
      ...(tag === null ? {allowOverwrite:false} : {ifMatch})
    });
    if (!result.etag || !tagOK(result.etag)) return res.status(503).json({error:'unconfirmed_write'});
    return res.json({tag:result.etag});
  } catch (err) {
    if (err instanceof BlobPreconditionFailedError || /already exists|precondition/i.test(err.message)) {
      console.warn('Planner storage condition', {op,quoted:tag?.startsWith('"'),precondition:err instanceof BlobPreconditionFailedError});
      return conflict(res, op === 'read' ? 'read_conflict' : tag === null ? 'create_conflict' : 'write_conflict');
    }
    return res.status(503).end();
  }
}
