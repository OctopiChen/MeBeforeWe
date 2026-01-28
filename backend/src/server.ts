import app from './app';
import prisma from './utils/prisma';

const PORT = process.env.PORT || 3000;

const server = app.listen(PORT, () => {
    console.log(`
╔═══════════════════════════════════════════╗
║   MeBeforeWe API Server                   ║
║   Version: 1.0.0 (Phase 1 MVP)            ║
║   Port: ${PORT}                              ║
║   Environment: ${process.env.NODE_ENV || 'development'}                  ║
╚═══════════════════════════════════════════╝
  `);
});

// 優雅關閉
process.on('SIGTERM', async () => {
    console.log('SIGTERM signal received: closing HTTP server');
    server.close(() => {
        console.log('HTTP server closed');
    });
    await prisma.$disconnect();
});

process.on('SIGINT', async () => {
    console.log('SIGINT signal received: closing HTTP server');
    server.close(() => {
        console.log('HTTP server closed');
    });
    await prisma.$disconnect();
    process.exit(0);
});
