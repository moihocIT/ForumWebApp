const jwt = require('jsonwebtoken');
const { BaiViet, NguoiDung, ChuyenMuc } = require('../models');

const xacThucNguoiDung = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) return res.status(401).json({ loi: 'Vui lòng đăng nhập' });

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ loi: 'Token không hợp lệ hoặc đã hết hạn' });
    req.user = user; 
    next();
  });
};

const phanQuyenAdmin = (req, res, next) => {
  if (req.user && req.user.vaiTro === 'admin') {
    next();
  } else {
    res.status(403).json({ loi: 'Bạn không có quyền admin' });
  }
};

const kiemTraQuyenMod = async (req, res, next) => {
  try {
    const threadId = req.params.id;
    const userId = req.user.id;
    const userRole = req.user.vaiTro;

   
    if (userRole === 'admin') return next();

  
    const baiViet = await BaiViet.findByPk(threadId);
    if (!baiViet) return res.status(404).json({ loi: 'Bài viết không tồn tại' });

    
    const user = await NguoiDung.findByPk(userId, {
      include: [{
        model: ChuyenMuc,
        as: 'quanLyChuyenMuc',
        where: { id: baiViet.chuyenMucId } 
      }]
    });

    if (user && user.quanLyChuyenMuc.length > 0) {
      
      req.baiViet = baiViet; 
      return next();
    }

    return res.status(403).json({ loi: 'Bạn không có quyền quản lý chuyên mục này' });

  } catch (err) {
    res.status(500).json({ loi: err.message });
  }
};

module.exports = { xacThucNguoiDung, phanQuyenAdmin, kiemTraQuyenMod };