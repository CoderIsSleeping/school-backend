const { randomUUID } = require('crypto');
const cloudinary = require('../config/cloudinary');

const BLOCKED_MESSAGE =
  'Cloudinary is blocking PDFs. In Cloudinary, open Settings > Security, turn on "Allow delivery of PDF and ZIP files", then upload again.';

const deletePdf = async (publicId) => {
  try {
    await cloudinary.uploader.destroy(publicId, { resource_type: 'raw' });
  } catch (error) {
    // The record is already gone or replaced, so a leftover file must not fail the request
    console.error('PDF cleanup failed:', publicId, error.message);
  }
};

// Free Cloudinary accounts accept PDFs but refuse to show them until a setting is changed.
// Check straight away, so the admin finds out now instead of parents finding a dead link.
const isBlocked = async (url) => {
  try {
    const res = await fetch(url, { method: 'HEAD', signal: AbortSignal.timeout(10000) });
    return res.status === 401 || res.status === 403;
  } catch {
    return false;
  }
};

const savePdf = async (file, folder) => {
  const result = await cloudinary.uploader.upload(file.tempFilePath, {
    resource_type: 'raw',
    folder,
    public_id: `${randomUUID()}.pdf`
  });

  if (await isBlocked(result.secure_url)) {
    await deletePdf(result.public_id);
    throw Object.assign(new Error(BLOCKED_MESSAGE), { status: 502 });
  }

  return { url: result.secure_url, publicId: result.public_id, name: file.name.slice(0, 200) };
};

module.exports = { savePdf, deletePdf };
