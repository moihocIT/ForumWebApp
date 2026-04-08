const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const BaiViet = sequelize.define('BaiViet', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  tieuDe: { type: DataTypes.STRING, allowNull: false },
  noiDung: { type: DataTypes.TEXT, allowNull: false }, 
  prefix: { type: DataTypes.STRING }, 
  luotXem: { type: DataTypes.INTEGER, defaultValue: 0 },
  ghim: { type: DataTypes.BOOLEAN, defaultValue: false }, 
  khoa: { type: DataTypes.BOOLEAN, defaultValue: false }, 
  nguoiTaoId: { type: DataTypes.INTEGER, allowNull: false },
  chuyenMucId: { type: DataTypes.INTEGER, allowNull: false }
}, { timestamps: true, tableName: 'threads' });

module.exports = BaiViet;