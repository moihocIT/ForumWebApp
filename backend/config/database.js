const Sequelize = require('sequelize');
require('dotenv').config();

const sequelize = new Sequelize(
  process.env.DB_NAME,     // 'datn_forum'
  process.env.DB_USER,     // 'root'
  process.env.DB_PASS, 
  {
    host: process.env.DB_HOST,
    dialect: 'mysql',
    logging: false,       
    timezone: '+07:00'
  }
);

module.exports = sequelize;