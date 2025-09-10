require('dotenv').config();
const express = require('express');
const { syncModels } = require('./models');
const { testConnection } = require('./config/database'); // ← Importar función de test
const authRoutes = require('./routes/authRoutes');
const notesRoutes = require('./routes/notesRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/notes', notesRoutes);

// Función de inicio mejorada
async function startServer() {
  try {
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