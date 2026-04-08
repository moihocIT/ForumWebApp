const { NguoiDung, ChuyenMuc } = require('../models');

const layDanhSachUser = async (req, res) => {
  try {
    const users = await NguoiDung.findAll({
      attributes: { exclude: ['matKhau'] },
      include: [{ model: ChuyenMuc, as: 'quanLyChuyenMuc', attributes: ['id', 'tenChuyenMuc'] }]
    });
    res.json(users);
  } catch (err) {
    res.status(500).json({ loi: err.message });
  }
};

const capNhatVaiTro = async (req, res) => {
  try {
    const { userId, vaiTro } = req.body;
    await NguoiDung.update({ vaiTro }, { where: { id: userId } });
    res.json({ thongDiep: 'Cập nhật vai trò thành công' });
  } catch (err) {
    res.status(500).json({ loi: err.message });
  }
};

const ganModVaoChuyenMuc = async (req, res) => {
  try {
    const { userId, chuyenMucId } = req.body;
    
    const user = await NguoiDung.findByPk(userId);
    const category = await ChuyenMuc.findByPk(chuyenMucId);

    if (!user || !category) return res.status(404).json({ loi: 'User hoặc Chuyên mục không tồn tại' });
    if (user.vaiTro !== 'mod' && user.vaiTro !== 'admin') return res.status(400).json({ loi: 'User phải có vai trò Mod trước' });

    await user.addQuanLyChuyenMuc(category); 
    
    res.json({ thongDiep: `Đã gán ${user.tenDangNhap} quản lý ${category.tenChuyenMuc}` });
  } catch (err) {
    res.status(500).json({ loi: err.message });
  }
};

module.exports = { layDanhSachUser, capNhatVaiTro, ganModVaoChuyenMuc };