require('dotenv').config();
const { sequelize, testConnection } = require('./config/database'); // <-- Cambia esta línea

async function main() {
  console.log('Testing DB connection with config:');
  console.log({
    DB_HOST: process.env.DB_HOST,
    DB_PORT: process.env.DB_PORT,
    DB_NAME: process.env.DB_NAME,
    DB_USER: process.env.DB_USER,
    DB_SSL: process.env.DB_SSL,
    NODE_ENV: process.env.NODE_ENV,
  });

  try {
    // Ahora usas el método testConnection que importaste
    const isConnected = await testConnection();

    if (isConnected) {
      console.log('OK: Database connection established successfully.');
      process.exit(0);
    } else {
      console.error('ERROR: Unable to connect to the database.');
      process.exit(1);
    }
  } catch (error) {
    console.error('ERROR: An unexpected error occurred.');
    console.error(error);
    process.exit(1);
  }
}

main();
