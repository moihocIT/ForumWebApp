const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notificationController');
const { xacThucNguoiDung } = require('../middleware/authMiddleware');


router.use(xacThucNguoiDung);

router.get('/', notificationController.layThongBao);
router.put('/read-all', notificationController.danhDauDaXem);
router.delete('/delete-all', notificationController.xoaTatCaThongBao);

module.exports = router;