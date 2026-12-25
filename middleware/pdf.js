const { open } = require('fs/promises');

const startsLikePdf = async (path) => {
  const handle = await open(path, 'r');
  try {
    const { buffer, bytesRead } = await handle.read(Buffer.alloc(1024), 0, 1024, 0);
    return buffer.subarray(0, bytesRead).includes('%PDF-');
  } finally {
    await handle.close();
  }
};

// Checks the uploaded "pdf" field and passes it on as req.pdf
exports.acceptPdf = ({ required }) => async (req, res, next) => {
  const file = req.files?.pdf;

  if (!file) {
    if (required) return res.status(400).json({ success: false, message: 'Choose a PDF file' });
    return next();
  }

  if (Array.isArray(file)) {
    return res.status(400).json({ success: false, message: 'Upload one PDF at a time' });
  }

  if (!(await startsLikePdf(file.tempFilePath))) {
    return res.status(400).json({ success: false, message: 'That file is not a PDF' });
  }

  req.pdf = file;
  next();
};
