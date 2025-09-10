const { Sequelize } = require('sequelize');

// Validación de variables de entorno críticas
const requiredEnvVars = ['DB_HOST', 'DB_USER', 'DB_PASSWORD', 'DB_NAME'];
const missingVars = requiredEnvVars.filter(varName => !process.env[varName]);

if (missingVars.length > 0) {
  console.error('❌ Variables de entorno faltantes:', missingVars.join(', '));
  process.exit(1);
}

// Configuración de SSL inteligente
const dbHost = process.env.DB_HOST.trim();
const isLocalHost = dbHost === '127.0.0.1' || dbHost === 'localhost';
const isAWS = dbHost.includes('.amazonaws.com');
const normalizedDbSsl = (process.env.DB_SSL || '').toString().trim().toLowerCase();
const normalizedNodeEnv = (process.env.NODE_ENV || '').toString().trim().toLowerCase();

// SSL es obligatorio para AWS RDS
const sslEnabled = isAWS || (normalizedDbSsl === 'true') || 
                  (normalizedNodeEnv === 'production' && !isLocalHost);

console.log('🔍 Configuración de conexión:');
console.log(`   Host: ${dbHost}`);
console.log(`   Puerto: ${process.env.DB_PORT || 5432}`);
console.log(`   Base de datos: ${process.env.DB_NAME}`);
console.log(`   SSL habilitado: ${sslEnabled ? '✅' : '❌'}`);
console.log(`   Es AWS RDS: ${isAWS ? '✅' : '❌'}`);

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: dbHost,
    port: parseInt(process.env.DB_PORT || '5432'),
    dialect: 'postgres',
    dialectOptions: sslEnabled ? {
      ssl: {
        require: true,
        rejectUnauthorized: false,
      },
    } : {},
    logging: process.env.NODE_ENV === 'development' ? console.log : false,
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000,
    },
    retry: {
      match: [
        /ETIMEDOUT/,
        /EHOSTUNREACH/,
        /ECONNRESET/,
        /ECONNREFUSED/,
        /ETIMEDOUT/,
        /ESOCKETTIMEDOUT/,
        /EHOSTUNREACH/,
        /EPIPE/,
        /EAI_AGAIN/,
        /SequelizeConnectionError/,
        /SequelizeConnectionRefusedError/,
        /SequelizeHostNotFoundError/,
        /SequelizeHostNotReachableError/,
        /SequelizeInvalidConnectionError/,
        /SequelizeConnectionTimedOutError/,
      ],
      max: 3,
    },
  }
);

// Función para testear la conexión
async function testConnection() {
  try {
    await sequelize.authenticate();
    console.log('✅ Conexión a la base de datos establecida correctamente.');
    return true;
  } catch (error) {
    console.error('❌ Error conectando a la base de datos:');
    console.error(`   Mensaje: ${error.message}`);
    console.error(`   Código: ${error.code || 'N/A'}`);
    
    // Sugerencias específicas según el error
    if (error.code === 'ETIMEDOUT') {
      console.error('💡 Sugerencia: Verifica que el Security Group de RDS permita conexiones desde tu IP.');
    } else if (error.code === 'ENOTFOUND') {
      console.error('💡 Sugerencia: Verifica que el endpoint de RDS sea correcto.');
    } else if (error.message.includes('password authentication failed')) {
      console.error('💡 Sugerencia: Verifica las credenciales de usuario y contraseña.');
    }
    
    return false;
  }
}

module.exports = sequelize;
module.exports.testConnection = testConnection;