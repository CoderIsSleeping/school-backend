const mongoose = require('mongoose');
const pdfFile = require('./pdfFile');

const TYPES = ['syllabus', 'timetable'];
const CLASSES = ['Nursery', 'UKG', ...Array.from({ length: 9 }, (_, i) => `Class ${i + 1}`)];

const classDocumentSchema = new mongoose.Schema({
  type: { type: String, enum: TYPES, required: true },
  className: { type: String, enum: CLASSES, required: true },
  file: { type: pdfFile, required: true }
}, { timestamps: true });

// One current syllabus and one current timetable per class
classDocumentSchema.index({ type: 1, className: 1 }, { unique: true });

module.exports = mongoose.model('ClassDocument', classDocumentSchema);
module.exports.TYPES = TYPES;
module.exports.CLASSES = CLASSES;
