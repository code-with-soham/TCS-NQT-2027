import { authorized } from '../access.mjs';
import { get, put, BlobPreconditionFailedError } from '@vercel/blob';

const path = 'planner/v1.enc';
const access = 'private';
const tagOK = tag => tag === null || (typeof tag === 'string' && /^[\x21-\x7e]{1,150}$/.test(tag) && !tag.includes('*'));

export default async function handler(req, res) {
  if (!authorized(req,res)) return;
  const { op, box, tag } = req.body || {};
  if (!tagOK(tag)) return res.status(400).end();
  try {
    if (op === 'read') {
      const file = await get(path, {access, useCache:false, ifNoneMatch:tag ?? undefined});
      if (!file) return res.json({tag:null});
      if (file.statusCode === 304) return res.json({tag});
      return res.json({tag:file.blob.etag, box:await new Response(file.stream).text()});
    }
    if (op !== 'write' || typeof box !== 'string' || box.length < 40 ||
        box.length > 4100000 || !/^[A-Za-z0-9+/]+={0,2}$/.test(box)) return res.status(400).end();
    // A missing tag permits creation only. Updates must match the version read.
    const result = await put(path, box, {
      access, addRandomSuffix:false, contentType:'application/octet-stream',
      ...(tag === null ? {allowOverwrite:false} : {ifMatch:tag})
    });
    return res.json({tag:result.etag});
  } catch (err) {
    if (err instanceof BlobPreconditionFailedError || /already exists|precondition/i.test(err.message)) {
      return res.status(409).end();
    }
    return res.status(503).end();
  }
}
