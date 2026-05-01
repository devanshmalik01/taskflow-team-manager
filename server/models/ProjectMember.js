const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

// Join table for Project <-> User (many-to-many for members)
const ProjectMember = sequelize.define('ProjectMember', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  }
}, {
  timestamps: true
});

module.exports = ProjectMember;
