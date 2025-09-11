const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const User = require('./User');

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
  status: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: 'private',
    validate: {
      isIn: [['private', 'pending', 'public']]
    }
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
}, {
  timestamps: true,
  paranoid: true,
  scopes: {
    notDeleted: {
      where: {
        isDeleted: false
      }
    },
    public: {
      where: {
        status: 'public'
      }
    }
  }
});

Note.belongsTo(User, {
  foreignKey: 'userId',
  as: 'user'
});

module.exports = Note;
