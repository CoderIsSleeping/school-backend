const express = require('express');
const router = express.Router();
const documentController = require('../controllers/documentController');
const authMiddleware = require('../middleware/auth');
const { allowRoles } = require('../middleware/roles');
const { acceptPdf } = require('../middleware/pdf');

router.get('/all', documentController.getAllDocuments);
router.put('/:type/:className', authMiddleware, allowRoles('admin'), documentController.checkDocument, acceptPdf({ required: true }), documentController.saveDocument);
router.delete('/:type/:className', authMiddleware, allowRoles('admin'), documentController.checkDocument, documentController.deleteDocument);

module.exports = router;
