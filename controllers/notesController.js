const { Note, User } = require('../models');

async function createNote(req, res) {
    try {
        const { title, content, isPublic, imageUrl } = req.body;
        const newNote = await Note.create({
            title,
            content,
            isPublic,
            imageUrl,
            userId: req.user.id
        });
        res.status(201).send(newNote);
    } catch (err) {
        console.error(err);
        res.status(400).send({ message: 'Error al crear la nota. Verifique los datos enviados.' });
    }
}

async function getNotes(req, res) {
    try {
        const notes = await Note.findAll({
            where: { userId: req.user.id, isDeleted: false }
        });
        res.send(notes);
    } catch (err) {
        console.error(err);
        res.status(500).send({ message: 'Ocurrió un error en el servidor.' });
    }
}

async function getPublicNotes(req, res) {
    try {
        const notes = await Note.findAll({
            where: { isPublic: true, isApproved: true, isDeleted: false },
            include: { model: User, attributes: ['username'], as: 'user' }
        });
        res.send(notes);
    } catch (err) {
        console.error(err);
        res.status(500).send({ message: 'Ocurrió un error en el servidor.' });
    }
}

async function getPublicNotesByUser(req, res) {
    try {
        const { userId } = req.params;
        const notes = await Note.findAll({
            where: { userId: userId, isPublic: true, isApproved: true, isDeleted: false },
            include: { model: User, attributes: ['username'], as: 'user' }
        });
        res.send(notes);
    } catch (err) {
        console.error(err);
        res.status(500).send({ message: 'Ocurrió un error en el servidor.' });
    }
}

async function approveNote(req, res) {
    try {
        const { id } = req.params;
        const note = await Note.findByPk(id);

        if (!note) return res.status(404).send({ message: 'Nota no encontrada.' });

        note.isApproved = true;
        await note.save();

        res.send({ message: 'Nota aprobada exitosamente.' });
    } catch (err) {
        console.error(err);
        res.status(500).send({ message: 'Ocurrió un error en el servidor.' });
    }
}

async function updateNote(req, res) {
    try {
        const { id } = req.params;
        const { title, content, isPublic, imageUrl } = req.body;
        
        const note = await Note.findOne({ where: { id, userId: req.user.id } });
        if (!note) return res.status(404).send({ message: 'Nota no encontrada o no tienes permiso para actualizarla.' });

        note.title = title;
        note.content = content;
        note.isPublic = isPublic;
        note.imageUrl = imageUrl;
        
        await note.save();
        res.send({ message: 'Nota actualizada exitosamente.', note });
    } catch (err) {
        console.error(err);
        res.status(500).send({ message: 'Ocurrió un error en el servidor.' });
    }
}

async function deleteNote(req, res) {
    try {
        const { id } = req.params;
        const note = await Note.findOne({ where: { id, userId: req.user.id } });
        if (!note) return res.status(404).send({ message: 'Nota no encontrada o no tienes permiso para eliminarla.' });

        note.isDeleted = true;
        await note.save();

        res.send({ message: 'Nota eliminada exitosamente.' });
    } catch (err) {
        console.error(err);
        res.status(500).send({ message: 'Ocurrió un error en el servidor.' });
    }
}

module.exports = {
    createNote,
    getNotes,
    getPublicNotes,
    getPublicNotesByUser,
    approveNote,
    updateNote,
    deleteNote
};
