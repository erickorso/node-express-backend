const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const User = require('./User'); // Asegúrate de que este import es correcto

const Note = sequelize.define('Note', {
    title: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    content: {
        type: DataTypes.TEXT,
        allowNull: false,
    },
    imageUrl: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    isPublic: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
    },
    isApproved: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
    },
    isDeleted: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
    },
    userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'Users',
            key: 'id'
        }
    }
});

Note.belongsTo(User, {
    foreignKey: 'userId',
    as: 'user'
});

User.hasMany(Note, {
    foreignKey: 'userId',
    as: 'notes'
});

module.exports = Note;
