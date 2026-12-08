const { Sequelize } = require('sequelize');
require('dotenv').config();

const options = {
    dialect: 'postgres',
    dialectModule: require('pg'),
    logging: false, // Отключаем вывод SQL-запросов в консоль
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000
    }
};

const databaseUrl = process.env.DATABASE_URL || process.env.POSTGRES_URL;
const sequelize = databaseUrl
  ? new Sequelize(databaseUrl, options)
  : new Sequelize(process.env.DB_NAME, process.env.DB_USER, process.env.DB_PASSWORD, {
      ...options,
      host: process.env.DB_HOST,
      port: process.env.DB_PORT || 5432,
    });

const connectDB = async () => {
  try {
    await sequelize.authenticate();
    console.log('Подключение к PostgreSQL успешно установлено.');
  } catch (error) {
    console.error('Ошибка подключения к базе данных:', error);
    process.exit(1);
  }
};

module.exports = { sequelize, connectDB };
