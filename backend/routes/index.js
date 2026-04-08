const express = require('express');
const router = express.Router();

const authRoutes = require('./authRoutes');
const threadRoutes = require('./threadRoutes');
const adminRoutes = require('./adminRoutes');
const categoryRoutes = require('./categoryRoutes');
const notificationRoutes = require('./notificationRoutes'); 
const userRoutes = require('./userRoutes');
const reportRoutes = require('./reportRoutes');
const chatRoutes = require('./chatRoutes');

router.use('/auth', authRoutes);
router.use('/threads', threadRoutes);
router.use('/admin', adminRoutes);
router.use('/categories', categoryRoutes);
router.use('/notifications', notificationRoutes); 
router.use('/users', userRoutes);
router.use('/reports', reportRoutes); 
router.use('/chat', chatRoutes);

module.exports = router;