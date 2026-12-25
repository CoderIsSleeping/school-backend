const mongoose = require('mongoose');
const pdfFile = require('./pdfFile');

const CATEGORIES = ['general', 'examination'];

const noticeSchema = new mongoose.Schema({
  heading: { 
    type: String, 
    required: [true, 'Heading is required'],
    trim: true,
    maxlength: [200, 'Heading cannot exceed 200 characters']
  },
  details: { 
    type: String, 
    // A notice can be just a heading and a PDF
    required: [function () { return !this.attachment; }, 'Details are required'],
    trim: true,
    maxlength: [5000, 'Details cannot exceed 5000 characters']
  },
  category: { type: String, enum: CATEGORIES, default: 'general' },
  attachment: pdfFile
}, { timestamps: true });

noticeSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Notice', noticeSchema);
