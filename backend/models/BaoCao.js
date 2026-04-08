const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const BaoCao = sequelize.define('BaoCao', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  lyDo: { type: DataTypes.STRING, allowNull: false },
  lienKet: { type: DataTypes.STRING, allowNull: false }, 
  moTa: { type: DataTypes.TEXT },
  trangThai: { 
    type: DataTypes.ENUM('cho_xu_ly', 'da_xu_ly', 'da_bo_qua'), 
    defaultValue: 'cho_xu_ly' 
  },
  nguoiBaoCaoId: { type: DataTypes.INTEGER, allowNull: true } 
}, { timestamps: true, tableName: 'reports' });

module.exports = BaoCao;