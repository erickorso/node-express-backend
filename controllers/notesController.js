const { Note, User } = require('../models');
const cloudinary = require('cloudinary').v2;
const streamifier = require('streamifier');

// Configuración de Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// Función auxiliar para subir archivos a Cloudinary
function uploadStream(req) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: 'notes-app' },
      (error, result) => {
        if (result) {
          resolve(result);
        } else {
          reject(error);
        }
      }
    );
    streamifier.createReadStream(req.file.buffer).pipe(stream);
  });
}

// 1. Crear una nota
async function createNote(req, res) {
  try {
    const { title, content, isPublic } = req.body;
    const userId = req.user.id;

    // Determinar el estado inicial de la nota
    let status = 'private';
    if (isPublic) {
      status = 'pending';
    }

    // Subir la imagen si existe
    let imageUrl = null;
    if (req.file) {
      const result = await uploadStream(req);
      imageUrl = result.secure_url;
    }

    const newNote = await Note.create({
      title,
      content,
      imageUrl,
      status,
      userId
    });

    res.status(201).json(newNote);
  } catch (error) {
    res.status(500).json({ message: 'Error al crear la nota.', error: error.message });
  }
}

// 2. Obtener todas las notas del usuario actual
async function getMyNotes(req, res) {
  try {
    const userId = req.user.id;
    const notes = await Note.findAll({
      where: { userId, isDeleted: false },
      include: {
        model: User,
        as: 'user',
        attributes: ['username']
      }
    });

    res.status(200).json(notes);
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener las notas.', error: error.message });
  }
}

// 3. Obtener todas las notas públicas (ahora por estatus)
async function getPublicNotes(req, res) {
  try {
    const publicNotes = await Note.findAll({
      where: {
        status: 'public',
        isDeleted: false
      },
      include: {
        model: User,
        as: 'user',
        attributes: ['username']
      }
    });

    res.status(200).json(publicNotes);
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener las notas públicas.', error: error.message });
  }
}

// 4. Obtener notas públicas por usuario
async function getPublicNotesByUser(req, res) {
  try {
    const { userId } = req.params;
    const notes = await Note.findAll({
      where: { userId, status: 'public', isDeleted: false },
      include: { model: User, attributes: ['username'], as: 'user' }
    });
    res.send(notes);
  } catch (err) {
    console.error(err);
    res.status(500).send({ message: 'Ocurrió un error en el servidor.' });
  }
}

// 5. Actualizar el estado de una nota (para administradores)
async function updateNoteStatus(req, res) {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const note = await Note.findByPk(id);

    if (!note) {
      return res.status(404).json({ message: 'Nota no encontrada.' });
    }

    if (!['private', 'pending', 'public'].includes(status)) {
      return res.status(400).json({ message: 'Estado inválido.' });
    }

    await note.update({ status });
    res.status(200).json({ message: 'Estado de la nota actualizado exitosamente.' });
  } catch (error) {
    res.status(500).json({ message: 'Error al actualizar el estado de la nota.', error: error.message });
  }
}

// 6. Actualizar una nota
async function updateNote(req, res) {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const { title, content, isPublic } = req.body;
    const userRole = req.user.role;

    const note = await Note.findOne({ where: { id, userId, isDeleted: false } });
    if (!note) {
      return res.status(404).json({ message: 'Nota no encontrada o no tienes permiso para actualizarla.' });
    }

    // Lógica para actualizar el estado
    let newStatus = note.status;
    if (userRole === 'admin' && req.body.status) {
      // El administrador puede cambiar directamente el estado
      newStatus = req.body.status;
    } else if (isPublic && note.status !== 'public') {
      // Si el usuario normal la marca como pública, se pone en pendiente
      newStatus = 'pending';
    } else if (!isPublic && note.status !== 'private') {
      // Si el usuario normal la desmarca, vuelve a ser privada
      newStatus = 'private';
    }
    
    // Subir la nueva imagen si existe
    let imageUrl = note.imageUrl;
    if (req.file) {
      const result = await uploadStream(req);
      imageUrl = result.secure_url;
    }
    
    await note.update({
      title: title || note.title,
      content: content || note.content,
      imageUrl: imageUrl,
      status: newStatus
    });
    
    res.status(200).json({ message: 'Nota actualizada exitosamente.', note });
  } catch (error) {
    res.status(500).json({ message: 'Error al actualizar la nota.', error: error.message });
  }
}

// 7. Eliminar (lógicamente) una nota
async function deleteNote(req, res) {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const note = await Note.findOne({ where: { id, userId, isDeleted: false } });
    
    if (!note) {
      return res.status(404).json({ message: 'Nota no encontrada o no tienes permiso para eliminarla.' });
    }
    
    await note.update({ isDeleted: true });
    res.status(200).json({ message: 'Nota eliminada (lógicamente) exitosamente.' });
  } catch (error) {
    res.status(500).json({ message: 'Error al eliminar la nota.', error: error.message });
  }
}

// 8. Obtener notas pendientes de aprobación (para administradores)
async function getPendingNotes(req, res) {
  try {
    const pendingNotes = await Note.findAll({
      where: {
        status: 'pending',
        isDeleted: false
      },
      include: {
        model: User,
        as: 'user',
        attributes: ['username']
      }
    });
    res.status(200).json(pendingNotes);
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener las notas pendientes.', error: error.message });
  }
}

module.exports = {
  createNote,
  getMyNotes,
  getPublicNotes,
  getPublicNotesByUser,
  updateNoteStatus,
  updateNote,
  deleteNote,
  getPendingNotes
};
