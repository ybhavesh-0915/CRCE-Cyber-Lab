const express = require('express');
const labController = require('../controllers/labController');
const { basicAuth, deleteAuth } = require('../middleware/basicAuth');

const router = express.Router();

// ---------- Read ----------
router.get('/', labController.getLabs);

// ---------- Create (Basic Auth) ----------
router.get('/upload', basicAuth, labController.showUploadForm);
router.post('/upload', basicAuth, labController.uploadLab);

// ---------- Update (Basic Auth) ----------
router.get('/edit/:id', basicAuth, labController.showEditForm);
router.post('/edit/:id', basicAuth, labController.editLab);

// ---------- Delete (separate delete password) ----------
router.get('/delete', labController.showDeletePage); // cards page — deletion itself asks for the delete password
router.post('/delete/:id', deleteAuth, labController.deleteLab);
router.delete('/labs/:id', deleteAuth, labController.deleteLab);

module.exports = router;
