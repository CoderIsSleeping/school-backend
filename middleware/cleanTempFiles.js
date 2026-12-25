const fs = require('fs');

// Uploads are written to a temporary folder. Remove them once the request is over, whatever happened to it.
module.exports = (req, res, next) => {
  const paths = Object.values(req.files ?? {}).flat().map((file) => file.tempFilePath);
  if (paths.length) {
    res.on('close', () => paths.forEach((path) => fs.rm(path, { force: true }, () => {})));
  }
  next();
};
