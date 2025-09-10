const sequelize = require('../config/database');
const User = require('./User');
const Note = require('./Note');

async function syncModels() {
  await sequelize.sync({ alter: true });
  console.log('Database & tables synced!');
}

module.exports = {
  sequelize,
  syncModels,
  User,
  Note,
};


