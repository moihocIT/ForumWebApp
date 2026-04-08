const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

router.post('/register', authController.dangKy);
router.post('/login', authController.dangNhap);
router.post('/forgot-password', authController.quenMatKhau); // [MỚI]
router.post('/reset-password', authController.datLaiMatKhau);

module.exports = router;