'use strict';
// Image processing (sharp) + bucket storage (S3-compatible, Railway Bucket).
const crypto = require('crypto');
const multer = require('multer');
const sharp = require('sharp');
const { HttpError } = require('./validate');

const WIDTHS = [640, 1280, 2560];
const MEDIA_RE = /^([a-z0-9-]{8,64}?)(?:-w(640|1280|2560))?$/;
const FORMATS = ['jpeg', 'png', 'webp', 'heif'];

function createS3() {
  const { S3Client } = require('@aws-sdk/client-s3');
  const e = process.env;
  // Railway buckets use virtual-hosted-style URLs, so forcePathStyle stays false
  return new S3Client({ region: e.BUCKET_REGION || 'auto', endpoint: e.BUCKET_ENDPOINT, forcePathStyle: false,
    credentials: { accessKeyId: e.BUCKET_ACCESS_KEY_ID, secretAccessKey: e.BUCKET_SECRET_ACCESS_KEY } });
}

module.exports = function media({ s3 }) {
  s3 = s3 || createS3();
  const { PutObjectCommand, GetObjectCommand, DeleteObjectCommand } = require('@aws-sdk/client-s3');
  const Bucket = () => process.env.BUCKET;

  const parse = multer({ storage: multer.memoryStorage(), limits: { fileSize: 15 * 1024 * 1024, files: 1, fields: 5, fieldSize: 8192 } }).single('photo');
  // multipart middleware that maps multer errors to our codes and requires a file
  const upload = (req, res, next) => parse(req, res, err => {
    if (err && err.code === 'LIMIT_FILE_SIZE') return next(new HttpError(413, 'too_large'));
    if (err) return next(new HttpError(400, 'invalid'));
    next(req.file ? undefined : new HttpError(400, 'no_photo'));
  });

  // Validate, auto-rotate by EXIF, strip all metadata (sharp drops it by default), store 3 webp sizes.
  async function storePhoto(buf) {
    let sizes;
    try {
      const img = sharp(buf, { limitInputPixels: 100e6 });
      if (!FORMATS.includes((await img.metadata()).format)) throw new Error('format');
      sizes = await Promise.all(WIDTHS.map(w => sharp(buf, { limitInputPixels: 100e6 }).rotate()
        .resize({ width: w, withoutEnlargement: true }).webp({ quality: 82 }).toBuffer({ resolveWithObject: true })));
    } catch { throw new HttpError(415, 'bad_image'); }
    const key = crypto.randomBytes(12).toString('hex');
    await Promise.all(sizes.map((s, i) => s3.send(new PutObjectCommand({ Bucket: Bucket(), Key: `${key}-w${WIDTHS[i]}`, Body: s.data, ContentType: 'image/webp' }))));
    const { width, height } = sizes[2].info; // largest variant, already rotated
    return { key, w: width, h: height };
  }

  const removePhoto = key => Promise.all(WIDTHS.map(w => s3.send(new DeleteObjectCommand({ Bucket: Bucket(), Key: `${key}-w${w}` })).catch(e => console.error('bucket delete failed:', e.name))));

  async function serve(req, res) {
    const m = MEDIA_RE.exec(req.params.key);
    if (!m) return res.status(404).json({ error: 'not_found' });
    try {
      const out = await s3.send(new GetObjectCommand({ Bucket: Bucket(), Key: m[2] ? req.params.key : `${m[1]}-w1280` }));
      res.set({ 'content-type': 'image/webp', 'cache-control': 'public, max-age=31536000, immutable', 'x-content-type-options': 'nosniff' });
      out.Body.on('error', () => res.destroy());
      out.Body.pipe(res);
    } catch (e) {
      if (e.name === 'NoSuchKey' || e.$metadata?.httpStatusCode === 404) return res.status(404).json({ error: 'not_found' });
      throw e;
    }
  }
  return { upload, storePhoto, removePhoto, serve };
};
