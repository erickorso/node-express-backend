require('dotenv').config();
const express = require('express');
const { syncModels } = require('./models');
const { testConnection } = require('./config/database');
const authRoutes = require('./routes/authRoutes');
const notesRoutes = require('./routes/notesRoutes');
const multer = require('multer');
const streamifier = require('streamifier');

const app = express();
const PORT = process.env.PORT || 3000;

// Configuración de multer para subir archivos en memoria
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

// Middleware
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
// Aplica multer como middleware a la ruta de notas para manejar archivos
app.use('/api/notes', upload.single('image'), notesRoutes);

// Función de inicio mejorada
async function startServer() {
  try {
    console.log('--- Diagnóstico de inicio de servidor ---');
    console.log(`Puerto del servidor: ${PORT}`);
    console.log(`Entorno: ${process.env.NODE_ENV || 'development'}`);
    console.log(`Variables de entorno de la DB:`);
    console.log(`  DB_HOST: ${process.env.DB_HOST}`);
    console.log(`  DB_USER: ${process.env.DB_USER}`);
    console.log(`  DB_NAME: ${process.env.DB_NAME}`);
    console.log(`  DB_PORT: ${process.env.DB_PORT}`);
    console.log('------------------------------------------');
    
    // 1. Probar conexión a la BD
    console.log('🔍 Probando conexión a la base de datos...');
    const isConnected = await testConnection();

    if (!isConnected) {
      console.error('❌ No se pudo conectar a la base de datos. Cerrando servidor.');
      process.exit(1);
    }

    // 2. Sincronizar modelos
    console.log('🔄 Sincronizando modelos...');
    await syncModels();
    console.log('✅ Modelos sincronizados correctamente.');

    // 3. Iniciar servidor
    app.listen(PORT, () => {
      console.log(`🚀 Servidor ejecutándose en puerto ${PORT}`);
      console.log(`🌍 Entorno: ${process.env.NODE_ENV || 'development'}`);
    });

  } catch (error) {
    console.error('❌ Error al iniciar el servidor:', error.message);
    process.exit(1);
  }
}

// Manejar cierre graceful
process.on('SIGINT', async () => {
  console.log('🛑 Cerrando servidor...');
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('🛑 Cerrando servidor...');
  process.exit(0);
});

startServer();
