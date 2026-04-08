const { BaoCao, NguoiDung, ThongBao, BaiViet } = require('../models');


const guiThongBaoHelper = async (req, nguoiNhanId, loai, lienKet, noiDungNgan) => {
    try {
        if (!nguoiNhanId) return;
        
    
        const thongBao = await ThongBao.create({
            nguoiNhanId, 
            nguoiGuiId: req.user.id, 
            loai, 
            lienKet, 
            noiDungNgan
        });

      
        const tbFull = await ThongBao.findByPk(thongBao.id, {
            include: [{ model: NguoiDung, as: 'nguoiGui', attributes: ['tenDangNhap', 'anhDaiDien'] }]
        });

     
        const io = req.app.get('socketio');
        if (io) {
            io.to(`user_${nguoiNhanId}`).emit('nhan_thong_bao', tbFull);
        }
    } catch (e) {
        console.error("Lỗi gửi thông báo helper:", e);
    }
};

const taoBaoCao = async (req, res) => {
  try {
    const { lyDo, lienKet, moTa } = req.body;
    const nguoiBaoCaoId = req.user ? req.user.id : null;

    await BaoCao.create({
      lyDo, lienKet, moTa, nguoiBaoCaoId
    });

    res.status(201).json({ thongDiep: 'Đã gửi báo cáo thành công' });
  } catch (err) {
    res.status(500).json({ loi: err.message });
  }
};

const layDanhSachBaoCao = async (req, res) => {
  try {
    const dsBaoCao = await BaoCao.findAll({
      include: [{ model: NguoiDung, as: 'nguoiBaoCao', attributes: ['tenDangNhap', 'email'] }],
      order: [['createdAt', 'DESC']]
    });
    res.json(dsBaoCao);
  } catch (err) {
    res.status(500).json({ loi: err.message });
  }
};

const capNhatTrangThai = async (req, res) => {
  try {
    const { id } = req.params;
    const { trangThai } = req.body;

    const baoCao = await BaoCao.findByPk(id);
    if (!baoCao) return res.status(404).json({ loi: 'Không tìm thấy báo cáo' });

    baoCao.trangThai = trangThai;
    await baoCao.save();

    if (trangThai === 'da_xu_ly') {
     
        if (baoCao.nguoiBaoCaoId) {
            await guiThongBaoHelper(
                req, 
                baoCao.nguoiBaoCaoId, 
                'REPORT_RESOLVED', 
                baoCao.lienKet, 
                'Admin đã xử lý báo cáo của bạn. Cảm ơn đóng góp của bạn!'
            );
        }

        try {
            const parts = baoCao.lienKet.split('/thread/');
            if (parts.length > 1) {
                const threadId = parseInt(parts[1].split('/')[0]); 
                
                const thread = await BaiViet.findByPk(threadId);
                if (thread && thread.nguoiTaoId) {
                    await guiThongBaoHelper(
                        req,
                        thread.nguoiTaoId,
                        'VIOLATION_WARNING',
                        baoCao.lienKet,
                        `Bài viết "${thread.tieuDe}" của bạn đã bị báo cáo và Admin đã xử lý.`
                    );
                }
            }
        } catch (parseErr) {
            console.error("Không thể parse thread ID từ link báo cáo:", parseErr);
        }
    }

    res.json({ thongDiep: 'Đã cập nhật trạng thái và gửi thông báo' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ loi: err.message });
  }
};

const xoaBaoCao = async (req, res) => {
    try {
        const { id } = req.params;
        await BaoCao.destroy({ where: { id } });
        res.json({ thongDiep: 'Đã xóa báo cáo' });
    } catch (err) {
        res.status(500).json({ loi: err.message });
    }
}

module.exports = { taoBaoCao, layDanhSachBaoCao, capNhatTrangThai, xoaBaoCao };