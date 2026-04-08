const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const TinNhan = sequelize.define('TinNhan', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  noiDung: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  daXem: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  }
 
}, {
  tableName: 'TinNhan',
  timestamps: true
});

module.exports = TinNhan;