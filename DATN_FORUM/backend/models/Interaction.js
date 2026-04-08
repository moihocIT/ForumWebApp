const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const TuongTac = sequelize.define('TuongTac', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  loai: { type: DataTypes.ENUM('like', 'dislike'), defaultValue: 'like' },
  nguoiDungId: { type: DataTypes.INTEGER, allowNull: false },
  baiVietId: { type: DataTypes.INTEGER, allowNull: true }, 
  binhLuanId: { type: DataTypes.INTEGER, allowNull: true } 
}, { timestamps: true, tableName: 'interactions' });

module.exports = TuongTac;