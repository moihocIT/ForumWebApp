const express = require('express');
const router = express.Router();
const threadController = require('../controllers/threadController');
const upload = require('../middleware/uploadMiddleware');
const { xacThucNguoiDung, kiemTraQuyenMod } = require('../middleware/authMiddleware');

router.get('/', threadController.layDanhSachBaiViet);
router.get('/:id', threadController.layChiTietBaiViet);

router.post('/', xacThucNguoiDung, upload.array('images', 10), threadController.taoBaiViet);
router.post('/:id/comments', xacThucNguoiDung, threadController.taoBinhLuan);
router.post('/:id/like', xacThucNguoiDung, threadController.thichBaiViet); 

router.post('/comments/:id/like', xacThucNguoiDung, threadController.thichBinhLuan);

router.put('/:id/lock', xacThucNguoiDung, kiemTraQuyenMod, threadController.khoaBaiViet);
router.delete('/:id', xacThucNguoiDung, kiemTraQuyenMod, threadController.xoaBaiViet);
router.put('/:id/move', xacThucNguoiDung, kiemTraQuyenMod, threadController.diChuyenBaiViet);

router.post('/:id/bookmark', xacThucNguoiDung, threadController.xuLyBookmark);
router.get('/bookmarked/list', xacThucNguoiDung, threadController.layDanhSachDaLuu);

module.exports = router;