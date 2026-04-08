const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const BinhLuan = sequelize.define('BinhLuan', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  noiDung: { type: DataTypes.TEXT, allowNull: false },
  nguoiBinhLuanId: { type: DataTypes.INTEGER, allowNull: false },
  baiVietId: { type: DataTypes.INTEGER, allowNull: false },
  parentId: { type: DataTypes.INTEGER, allowNull: true }
}, { timestamps: true, tableName: 'comments' });

module.exports = BinhLuan;