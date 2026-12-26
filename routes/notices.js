const express = require('express');
const router = express.Router();
const noticeController = require('../controllers/noticeController');
const authMiddleware = require('../middleware/auth');
const { allowRoles } = require('../middleware/roles');
const { acceptPdf } = require('../middleware/pdf');
const liveUpdates = require('../utils/liveUpdates');

router.post('/create', authMiddleware, allowRoles('admin'), acceptPdf({ required: false }), noticeController.createNotice);
router.get('/all', noticeController.getAllNotices);
router.get('/live', liveUpdates.listen);
router.get('/latest', noticeController.getLatestNotice);
router.delete('/:id', authMiddleware, allowRoles('admin'),noticeController.deleteNotice);

module.exports = router;
