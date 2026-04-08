const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ChuyenMuc = sequelize.define('ChuyenMuc', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  tenChuyenMuc: { type: DataTypes.STRING, allowNull: false },
  slug: { type: DataTypes.STRING, unique: true },
  moTa: { type: DataTypes.STRING },
  icon: { type: DataTypes.STRING },
  parentId: { type: DataTypes.INTEGER, allowNull: true }
}, { timestamps: false, tableName: 'categories' });

module.exports = ChuyenMuc;