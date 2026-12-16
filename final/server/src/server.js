import dotenv from 'dotenv';
import { createApp } from './app.js';
import { connectDB } from './config/db.js';
import { seedInitialData } from './seed/seedData.js';

dotenv.config();

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  const app = createApp();

  // Connect to MongoDB
  const dbConnection = await connectDB();
  if (dbConnection) {
    // Seed initial data if collections are empty
    await seedInitialData();
  }

  const server = app.listen(PORT, () => {
    console.log(`===============================================`);
    console.log(`🚀 Сервер АвтоПрофи успешно запущен!`);
    console.log(`📡 URL: http://localhost:${PORT}`);
    console.log(`📋 API Docs & Routes: http://localhost:${PORT}/api`);
    console.log(`💚 Healthcheck: http://localhost:${PORT}/api/health`);
    console.log(`===============================================`);
  });

  const shutdown = async () => {
    console.log('\n[Server] Завершение работы...');
    server.close(() => {
      console.log('[Server] HTTP-сервер остановлен');
      process.exit(0);
    });
  };

  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
};

startServer().catch((err) => {
  console.error('[Server] Фатальная ошибка при запуске:', err);
  process.exit(1);
});
