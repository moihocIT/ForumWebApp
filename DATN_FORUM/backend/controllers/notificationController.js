const { ThongBao, NguoiDung } = require('../models');

const layThongBao = async (req, res) => {
  try {
    const userId = req.user.id;
    
    const dsThongBao = await ThongBao.findAll({
      where: { nguoiNhanId: userId },
      include: [
        { 
          model: NguoiDung, 
          as: 'nguoiGui', 
          attributes: ['tenDangNhap', 'anhDaiDien'] 
        }
      ],
      order: [['createdAt', 'DESC']],
      limit: 20
    });

    res.json(dsThongBao);
  } catch (err) {
    res.status(500).json({ loi: err.message });
  }
};

const danhDauDaXem = async (req, res) => {
    try {
        const userId = req.user.id;
        await ThongBao.update({ daXem: true }, { where: { nguoiNhanId: userId, daXem: false } });
        res.json({ thongDiep: "Đã đánh dấu xem hết" });
    } catch (err) {
        res.status(500).json({ loi: err.message });
    }
}

const xoaTatCaThongBao = async (req, res) => {
    try {
        const userId = req.user.id;
        await ThongBao.destroy({ 
            where: { nguoiNhanId: userId } 
        });
        
        res.json({ thongDiep: "Đã xóa tất cả thông báo" });
    } catch (err) {
        res.status(500).json({ loi: err.message });
    }
};

module.exports = { layThongBao, danhDauDaXem, xoaTatCaThongBao };