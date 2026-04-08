const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const NguoiDung = sequelize.define('NguoiDung', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  tenDangNhap: { type: DataTypes.STRING, allowNull: false, unique: true },
  email: { type: DataTypes.STRING, allowNull: false, unique: true, validate: { isEmail: true } },
  matKhau: { type: DataTypes.STRING, allowNull: false },
  hoTen: { type: DataTypes.STRING },
  anhDaiDien: { type: DataTypes.STRING, defaultValue: 'default-avatar.png' },
  vaiTro: { type: DataTypes.ENUM('admin', 'mod', 'member'), defaultValue: 'member' },
  uyTin: { type: DataTypes.INTEGER, defaultValue: 0 },
  trangThai: { type: DataTypes.BOOLEAN, defaultValue: true },
  resetPasswordToken: { type: DataTypes.STRING },
  resetPasswordExpires: { type: DataTypes.DATE }
}, { timestamps: true, tableName: 'users' });

module.exports = NguoiDung;