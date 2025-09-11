const express = require('express');
const { createNote, getMyNotes, getPublicNotes, getPublicNotesByUser, updateNoteStatus, updateNote, deleteNote, getPendingNotes } = require('../controllers/notesController');
const authenticateToken = require('../middlewares/authMiddleware');
const adminMiddleware = require('../middlewares/adminMiddleware');

const router = express.Router();

// Rutas públicas (no requieren autenticación)
router.get('/public', getPublicNotes);
router.get('/public/:userId', getPublicNotesByUser);

// Rutas protegidas (requieren autenticación)
router.post('/', authenticateToken, createNote);
router.get('/my', authenticateToken, getMyNotes);
router.put('/:id', authenticateToken, updateNote);
router.delete('/:id', authenticateToken, deleteNote);

// Rutas protegidas por admin (requieren autenticación y rol de admin)
router.get('/admin/pending', authenticateToken, adminMiddleware, getPendingNotes);
router.put('/status/:id', authenticateToken, adminMiddleware, updateNoteStatus);

module.exports = router;
