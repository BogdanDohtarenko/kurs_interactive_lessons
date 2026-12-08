require('dotenv').config();
const path = require('node:path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { connectDB, sequelize } = require('./src/config/db.js');

// Importing models to initialize associations
require('./src/models/User.js');
require('./src/models/Course.js');
require('./src/models/Lesson.js');
require('./src/models/Test.js');      
require('./src/models/Task.js');     
require('./src/models/Progress.js');

// Importing routes
const authRoutes = require('./src/routes/authRoutes'); 
const courseRoutes = require('./src/routes/courseRoutes');
const lessonRoutes = require('./src/routes/lessonRoutes');
const testRoutes = require('./src/routes/testRoutes');
const taskRoutes = require('./src/routes/taskRoutes');
const progressRoutes = require('./src/routes/progressRoutes');
const errorHandler = require('./src/middlewares/errorHandler');

const app = express();

app.use(helmet()); 
app.use(cors({ origin: process.env.CLIENT_URL ? process.env.CLIENT_URL.split(',') : ['http://localhost:5173', 'http://localhost:8080'] })); 
app.use(express.json({limit: '256kb'})); 
app.use(express.urlencoded({ extended: true }));

// Mounting routes
app.use('/api/auth', authRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/lessons', lessonRoutes);
app.use('/api/tests', testRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/progress', progressRoutes);

app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', message: 'API работает стабильно' });
});

if (process.env.SERVE_FRONTEND === 'true') {
  const frontend = path.resolve(__dirname, '../frontend/dist');
  app.use(express.static(frontend));
  app.get(/^(?!\/api(?:\/|$)).*/, (req, res, next) => {
    if (!req.accepts('html') || path.extname(req.path)) return next();
    return res.sendFile(path.join(frontend, 'index.html'));
  });
}

app.use((req, res, next) => {
  const error = new Error(`Маршрут не найден - ${req.originalUrl}`);
  res.status(404);
  next(error);
});

app.use(errorHandler)

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32 || process.env.JWT_SECRET.startsWith('replace_with_')) throw new Error('JWT_SECRET должен содержать минимум 32 символа');
    await connectDB();
    
    await sequelize.sync({ alter: process.env.DB_SYNC_ALTER === 'true' });
    console.log('Модели синхронизированы с базой данных.');

    app.listen(PORT, process.env.HOST || '0.0.0.0', () => {
      console.log(`Сервер запущен на порту ${PORT}`);
    });
  } catch (error) {
    console.error('Не удалось запустить сервер:', error.message);
    process.exitCode = 1;
  }
};

if (require.main === module) startServer();
module.exports = app;
