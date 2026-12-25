const mongoose = require('mongoose');

// A PDF kept on Cloudinary, stored inside a notice or a class document
module.exports = new mongoose.Schema({
  url: { type: String, required: true },
  publicId: { type: String, required: true },
  name: { type: String, required: true }
}, { _id: false });
