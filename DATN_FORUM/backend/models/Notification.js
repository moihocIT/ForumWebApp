const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ThongBao = sequelize.define('ThongBao', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  nguoiNhanId: { type: DataTypes.INTEGER, allowNull: false }, 
  nguoiGuiId: { type: DataTypes.INTEGER, allowNull: false }, 
  loai: { 
      type: DataTypes.STRING, 
      allowNull: false 
  },
  lienKet: { type: DataTypes.STRING }, 
  noiDungNgan: { type: DataTypes.STRING }, 
  daXem: { type: DataTypes.BOOLEAN, defaultValue: false }
}, { timestamps: true, tableName: 'notifications' });

module.exports = ThongBao;