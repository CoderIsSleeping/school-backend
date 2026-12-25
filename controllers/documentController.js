const ClassDocument = require('../models/ClassDocument');
const { savePdf, deletePdf } = require('../utils/pdfStorage');

exports.checkDocument = (req, res, next) => {
  const { type, className } = req.params;
  if (!ClassDocument.TYPES.includes(type) || !ClassDocument.CLASSES.includes(className)) {
    return res.status(404).json({ success: false, message: 'Unknown class or document type' });
  }
  next();
};

exports.getAllDocuments = async (req, res) => {
  try {
    const documents = await ClassDocument.find();
    res.json({ success: true, documents });
  } catch (error) {
    console.error('Fetch documents error:', error.message);
    res.status(500).json({ success: false, message: 'Error fetching documents' });
  }
};

// Adds the PDF for a class, or replaces the one that is there
exports.saveDocument = async (req, res) => {
  const { type, className } = req.params;
  try {
    const file = await savePdf(req.pdf, type);

    let previous;
    try {
      previous = await ClassDocument.findOneAndUpdate(
        { type, className },
        { file },
        { upsert: true, runValidators: true }
      );
    } catch (dbError) {
      await deletePdf(file.publicId);
      throw dbError;
    }

    if (previous) await deletePdf(previous.file.publicId);
    res.json({ success: true, message: `${className} ${type} updated` });
  } catch (error) {
    console.error('Save document error:', error.message);
    res.status(error.status ?? 500).json({ success: false, message: error.status ? error.message : 'Upload failed' });
  }
};

exports.deleteDocument = async (req, res) => {
  const { type, className } = req.params;
  try {
    const document = await ClassDocument.findOneAndDelete({ type, className });
    if (!document) {
      return res.status(404).json({ success: false, message: 'Document not found' });
    }
    await deletePdf(document.file.publicId);
    res.json({ success: true, message: `${className} ${type} removed` });
  } catch (error) {
    console.error('Delete document error:', error.message);
    res.status(500).json({ success: false, message: 'Error removing document' });
  }
};
