
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const HinhAnh = sequelize.define('HinhAnh', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  url: { type: DataTypes.STRING, allowNull: false }, 
  baiVietId: { type: DataTypes.INTEGER, allowNull: false }
}, { timestamps: false, tableName: 'thread_images' });

module.exports = HinhAnh;