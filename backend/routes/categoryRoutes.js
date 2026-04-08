const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/categoryController');
const { xacThucNguoiDung, phanQuyenAdmin } = require('../middleware/authMiddleware');

router.get('/', categoryController.layCayChuyenMuc);


router.post('/', xacThucNguoiDung, phanQuyenAdmin, categoryController.taoChuyenMuc);

module.exports = router;