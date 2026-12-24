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
      // A cached weak HTTP validator requires a full read before updating.
      const conditional = tag && !tag.startsWith('W/') ? tag : undefined;
      const file = await get(path, {access, useCache:false, ifNoneMatch:conditional});
      if (!file) return res.json({tag:null});
      if (file.statusCode === 304 && conditional) return res.json({tag});
      const version = file.blob?.etag;
      if (file.statusCode !== 200 || !version || !tagOK(version) || !file.stream)
        return res.status(503).json({error:'version_unavailable'});
      const box = await new Response(file.stream).text();
      if (version.startsWith('W/')) {
        // Private downloads can weaken the strong Blob ETag in transit.
        // Require the exact same quoted opaque value and byte length.
        // A racing update here or at put() must trigger a new read.
        const meta = await head(path);
        if (!tagOK(meta.etag) || !/^"[^"]+"$/.test(meta.etag) ||
            version !== 'W/' + meta.etag || meta.size !== Buffer.byteLength(box))
          return conflict(res,'read_conflict');
        return res.json({tag:meta.etag, box});
      }
      return res.json({tag:version, box});
    }
    if (op !== 'write' || typeof box !== 'string' || box.length < 40 ||
        box.length > 4100000 || !/^[A-Za-z0-9+/]+={0,2}$/.test(box)) return res.status(400).end();
    // A missing tag permits creation only. Updates must match the version read.
    // get() exposes the HTTP ETag header. Verify its exact
    // representation against Blob metadata before using the write API.
    // Never substitute a newer version or fall back to an unconditional put.
    if (tag?.startsWith('W/')) return conflict(res,'fresh_read_required');
    let ifMatch = tag;
    if (tag !== null) {
      const metadata = await head(path);
      const stored = metadata.etag;
      if (!stored || !tagOK(stored)) return res.status(503).json({error:'version_unavailable'});
      if (tag !== stored && tag !== '"' + stored + '"' && stored !== '"' + tag + '"') {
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
      return conflict(res, op === 'read' ? 'read_conflict' : tag === null ? 'create_conflict' : 'write_conflict');
    }
    return res.status(503).end();
  }
}
