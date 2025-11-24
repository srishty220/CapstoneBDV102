// src/db.js
require('dotenv').config();
const { Sequelize } = require('sequelize');

const sequelize = new Sequelize(process.env.DATABASE_URL, {
  dialect: 'postgres',
  logging: false,
});

async function testConnection() {
  try {
    await sequelize.authenticate();
    console.log('DB connection OK');
  } catch (err) {
    console.error('DB connection failed:', err.message);
  }
}

module.exports = { sequelize, testConnection };
