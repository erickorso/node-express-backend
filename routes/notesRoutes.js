const express = require('express');
const { createNote, getNotes, getPublicNotes, getPublicNotesByUser, approveNote, updateNote, deleteNote } = require('../controllers/notesController');
const authenticateToken = require('../middlewares/authMiddleware');
const adminMiddleware = require('../middlewares/adminMiddleware');

const router = express.Router();

// Rutas públicas (no requieren autenticación)
router.get('/public', getPublicNotes);
router.get('/public/:userId', getPublicNotesByUser);

// Rutas protegidas (requieren autenticación)
router.post('/', authenticateToken, createNote);
router.get('/', authenticateToken, getNotes);
router.put('/:id', authenticateToken, updateNote);
router.delete('/:id', authenticateToken, deleteNote);

// Ruta protegida por admin (requiere autenticación y rol de admin)
router.put('/approve/:id', authenticateToken, adminMiddleware, approveNote);

module.exports = router;
