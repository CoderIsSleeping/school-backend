const Notice = require('../models/Notice');
const { savePdf, deletePdf } = require('../utils/pdfStorage');
const { announceNotices } = require('../utils/liveUpdates');

exports.createNotice = async (req, res) => {
  try {
    const { heading, details = '', category = 'general' } = req.body ?? {};

    // Input validation
    if (!heading || (!details && !req.pdf)) {
      return res.status(400).json({ success: false, message: 'Add a heading, and either details or a PDF' });
    }

    if (typeof heading !== 'string' || typeof details !== 'string') {
      return res.status(400).json({ success: false, message: 'Invalid input types' });
    }

    const notice = new Notice({ heading: heading.trim(), details: details.replace(/\r\n/g, '\n').trim(), category });
    if (req.pdf) notice.attachment = await savePdf(req.pdf, 'notices');

    try {
      await notice.save();
    } catch (dbError) {
      if (notice.attachment) await deletePdf(notice.attachment.publicId);
      throw dbError;
    }

    announceNotices();
    res.status(201).json({ 
      success: true, 
      message: 'Notice created successfully',
      notice 
    });
  } catch (error) {
    console.error('Create notice error:', error.message);
    if (error.name === 'ValidationError') {
      return res.status(400).json({ success: false, message: Object.values(error.errors)[0].message });
    }
    res.status(error.status ?? 500).json({ success: false, message: error.status ? error.message : 'Error creating notice' });
  }
};

exports.getAllNotices = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;
    const filter = req.query.category === 'examination' ? { category: 'examination' } : {};

    const [notices, total] = await Promise.all([
      Notice.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Notice.countDocuments(filter)
    ]);

    res.json({ 
      success: true, 
      notices,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Fetch notices error:', error.message);
    res.status(500).json({ success: false, message: 'Error fetching notices' });
  }
};

exports.getLatestNotice = async (req, res) => {
  try {
    const notice = await Notice.findOne().sort({ createdAt: -1 });
    
    if (!notice) {
      return res.status(404).json({ success: false, message: 'No notices found' });
    }

    res.json({ success: true, notice });
  } catch (error) {
    console.error('Fetch latest notice error:', error.message);
    res.status(500).json({ success: false, message: 'Error fetching latest notice' });
  }
};

exports.deleteNotice = async (req, res) => {
  try {
    const notice = await Notice.findById(req.params.id);
    
    if (!notice) {
      return res.status(404).json({ success: false, message: 'Notice not found' });
    }

    await Notice.findByIdAndDelete(req.params.id);
    announceNotices();
    if (notice.attachment) await deletePdf(notice.attachment.publicId);
    res.json({ success: true, message: 'Notice deleted successfully' });
  } catch (error) {
    console.error('Delete notice error:', error.message);
    res.status(500).json({ success: false, message: 'Error deleting notice' });
  }
};
