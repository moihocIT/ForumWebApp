const { BaiViet, NguoiDung, ChuyenMuc, BinhLuan, TuongTac, ThongBao, HinhAnh, Bookmark } = require('../models');
const { Op } = require('sequelize');


const layDanhSachBaiViet = async (req, res) => {
  try {
 
    const page = parseInt(req.query.page) || 1;     
    const limit = parseInt(req.query.limit) || 10;  
    const keyword = req.query.keyword || '';        
    const chuyenMucId = req.query.chuyenMucId;       
    const sort = req.query.sort || 'moi_nhat';      

    const offset = (page - 1) * limit; 

   
    let whereClause = {};
    
   
    if (keyword) {
        whereClause.tieuDe = { [Op.like]: `%${keyword}%` };
    }

   
    if (chuyenMucId) {
        whereClause.chuyenMucId = chuyenMucId;
    }

   
    let orderClause = [['createdAt', 'DESC']];
    if (sort === 'xu_huong') {
        orderClause = [['luotXem', 'DESC']];
    } else if (sort === 'cu_nhat') {
        orderClause = [['createdAt', 'ASC']];
    }


    const { count, rows } = await BaiViet.findAndCountAll({
      where: whereClause,
      include: [
        { model: NguoiDung, as: 'tacGia', attributes: ['id', 'tenDangNhap', 'anhDaiDien', 'vaiTro'] },
        { model: ChuyenMuc, as: 'chuyenMuc', attributes: ['tenChuyenMuc', 'slug'] },
        { model: HinhAnh, as: 'dsAnh', attributes: ['url'] },
        { model: TuongTac, as: 'dsLike' },
        { model: BinhLuan, as: 'dsBinhLuan' }
      ],
      order: orderClause,
      limit: limit,
      offset: offset,
      distinct: true 
    });

 
    res.json({
        data: rows,
        pagination: {
            total: count,
            page: page,
            limit: limit,
            totalPages: Math.ceil(count / limit)
        }
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ loi: err.message });
  }
};

const taoBaiViet = async (req, res) => {
  try {
    const { tieuDe, noiDung, chuyenMucId, prefix } = req.body;
    const nguoiTaoId = req.user ? req.user.id : null; 

   
    const category = await ChuyenMuc.findByPk(chuyenMucId);
    if (!category || category.parentId === null) {
       return res.status(400).json({ loi: 'Vui lòng chọn chuyên mục con cụ thể' });
    }

 
    const baiVietMoi = await BaiViet.create({
      tieuDe, noiDung, chuyenMucId, nguoiTaoId, prefix
    });

 
    if (req.files && req.files.length > 0) {
      const imageRecords = req.files.map(file => ({
        url: file.path,
        baiVietId: baiVietMoi.id
      }));
      await HinhAnh.bulkCreate(imageRecords);
    }

    if (nguoiTaoId) {
        await NguoiDung.increment({ uyTin: 5 }, { where: { id: nguoiTaoId } });
    }

    res.status(201).json({ thongDiep: 'Đăng bài thành công', data: baiVietMoi });
  } catch (err) {
    console.error(err);
    res.status(500).json({ loi: err.message });
  }
};

const khoaBaiViet = async (req, res) => {
  try {
    const { id } = req.params;
   
    const baiViet = req.baiViet || await BaiViet.findByPk(id);
    
    baiViet.khoa = !baiViet.khoa;
    await baiViet.save();
    
    res.json({ thongDiep: `Đã ${baiViet.khoa ? 'khóa' : 'mở khóa'} bài viết` });
  } catch (err) {
    res.status(500).json({ loi: err.message });
  }
};

const xoaBaiViet = async (req, res) => {
  try {
    const { id } = req.params;
    await BaiViet.destroy({ where: { id } });
    res.json({ thongDiep: 'Đã xóa bài viết thành công' });
  } catch (err) {
    res.status(500).json({ loi: err.message });
  }
};

const diChuyenBaiViet = async (req, res) => {
  try {
    const { id } = req.params;
    const { chuyenMucMoiId } = req.body;
    
    const baiViet = req.baiViet || await BaiViet.findByPk(id);
    baiViet.chuyenMucId = chuyenMucMoiId;
    await baiViet.save();

    res.json({ thongDiep: 'Đã chuyển bài viết sang chuyên mục mới' });
  } catch (err) {
    res.status(500).json({ loi: err.message });
  }
};

const layChiTietBaiViet = async (req, res) => {
  try {
    const { id } = req.params;
    const baiViet = await BaiViet.findByPk(id, {
      include: [
        { model: NguoiDung, as: 'tacGia', attributes: ['id', 'tenDangNhap', 'anhDaiDien'] },
        { 
          model: ChuyenMuc, 
          as: 'chuyenMuc', 
          attributes: ['id', 'tenChuyenMuc', 'slug', 'parentId'],
          include: [
            {
              model: ChuyenMuc,
              as: 'parent', 
              attributes: ['id', 'tenChuyenMuc', 'slug']
            }
          ]
        },
        { model: HinhAnh, as: 'dsAnh', attributes: ['id', 'url'] },
        { 
          model: TuongTac, as: 'dsLike', attributes: ['nguoiDungId'] 
        },
        { 
          model: BinhLuan, 
          as: 'dsBinhLuan',
          include: [
            { model: NguoiDung, as: 'nguoiBinhLuan', attributes: ['id', 'tenDangNhap', 'anhDaiDien', 'vaiTro'] },
            { model: TuongTac, as: 'dsLike', attributes: ['nguoiDungId'] } // Like của comment
          ]
        }
      ],
      order: [[{ model: BinhLuan, as: 'dsBinhLuan' }, 'createdAt', 'ASC']]
    });

    if (!baiViet) return res.status(404).json({ loi: 'Bài viết không tồn tại' });
    baiViet.luotXem += 1;
    await baiViet.save();
    res.json(baiViet);
  } catch (err) {
    res.status(500).json({ loi: err.message });
  }
};

const taoBinhLuan = async (req, res) => {
  try {
    const { id } = req.params; 
    const { noiDung, parentId } = req.body; 
    const nguoiBinhLuanId = req.user.id;

    const baiViet = await BaiViet.findByPk(id);
    if (!baiViet) return res.status(404).json({ loi: 'Bài viết không tồn tại' });
    if (baiViet.khoa) return res.status(403).json({ loi: 'Bài viết đã bị khóa' });

    const binhLuanMoi = await BinhLuan.create({
      noiDung, baiVietId: id, nguoiBinhLuanId, parentId: parentId || null
    });

    const binhLuanDayDu = await BinhLuan.findByPk(binhLuanMoi.id, {
      include: [
        { model: NguoiDung, as: 'nguoiBinhLuan', attributes: ['id', 'tenDangNhap', 'anhDaiDien', 'vaiTro'] },
        { model: TuongTac, as: 'dsLike', attributes: ['nguoiDungId'] }
      ]
    });

   
    if (parentId) {
      
       const commentCha = await BinhLuan.findByPk(parentId);
       if (commentCha) {
         await guiThongBao(req, commentCha.nguoiBinhLuanId, 'REPLY_COMMENT', `/thread/${id}`, `đã trả lời bình luận của bạn`);
       }
    } else {
      
       await guiThongBao(req, baiViet.nguoiTaoId, 'COMMENT_THREAD', `/thread/${id}`, `đã bình luận vào bài viết của bạn`);
    }

    res.status(201).json({ thongDiep: 'Đã gửi bình luận', data: binhLuanDayDu });
  } catch (err) {
    res.status(500).json({ loi: err.message });
  }
};


const guiThongBao = async (req, nguoiNhanId, loai, lienKet, noiDungNgan) => {
  try {
    const nguoiGuiId = req.user.id;
    if (nguoiNhanId === nguoiGuiId) return; 

   
    const thongBao = await ThongBao.create({
      nguoiNhanId, nguoiGuiId, loai, lienKet, noiDungNgan
    });

   
    const tbFull = await ThongBao.findByPk(thongBao.id, {
      include: [{ model: NguoiDung, as: 'nguoiGui', attributes: ['tenDangNhap', 'anhDaiDien'] }]
    });

   
    const io = req.app.get('socketio');
    io.to(`user_${nguoiNhanId}`).emit('nhan_thong_bao', tbFull);
    
  } catch (e) {
    console.error("Lỗi gửi thông báo:", e);
  }
};


const thichBaiViet = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const baiViet = await BaiViet.findByPk(id); 
    if (!baiViet) return res.status(404).json({ loi: 'Bài viết không tồn tại' });

    if (baiViet.khoa) {
        return res.status(403).json({ loi: 'Bài viết đã bị khóa, không thể thích' });
    }

    const existingLike = await TuongTac.findOne({ where: { baiVietId: id, nguoiDungId: userId } });

    if (existingLike) {
      await existingLike.destroy();
      
      if (baiViet.nguoiTaoId !== userId) {
          console.log(`[UY TÍN] User ${baiViet.nguoiTaoId} bị hủy like bài: -2 điểm`);
          await NguoiDung.decrement('uyTin', { by: 2, where: { id: baiViet.nguoiTaoId } });
      } else {
          console.log(`[UY TÍN] Tự hủy like chính mình: Không trừ điểm`);
      }

      res.json({ liked: false, thongDiep: 'Đã bỏ thích' });
    } else {
      await TuongTac.create({ baiVietId: id, nguoiDungId: userId, loai: 'like' });
      
      if (baiViet.nguoiTaoId !== userId) {
          console.log(`[UY TÍN] User ${baiViet.nguoiTaoId} được like bài: +2 điểm`);
          await NguoiDung.increment('uyTin', { by: 2, where: { id: baiViet.nguoiTaoId } });
      } else {
          console.log(`[UY TÍN] Tự like chính mình: Không cộng điểm`);
      }
      
      await guiThongBao(req, baiViet.nguoiTaoId, 'LIKE_THREAD', `/thread/${id}`, `đã thích bài viết của bạn`);
      
      res.json({ liked: true, thongDiep: 'Đã thích' });
    }
  } catch (err) {
    res.status(500).json({ loi: err.message });
  }
};

const thichBinhLuan = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const existingLike = await TuongTac.findOne({ where: { binhLuanId: id, nguoiDungId: userId } });
    const binhLuan = await BinhLuan.findByPk(id);
    if (existingLike) {
      await existingLike.destroy();
      if (binhLuan.nguoiBinhLuanId !== userId) {
          await NguoiDung.decrement({ uyTin: 1 }, { where: { id: binhLuan.nguoiBinhLuanId } });
      }
      res.json({ liked: false, thongDiep: 'Đã bỏ thích bình luận' });
    } else {
      await TuongTac.create({ binhLuanId: id, nguoiDungId: userId, loai: 'like' });
      if (binhLuan.nguoiBinhLuanId !== userId) {
          await NguoiDung.increment({ uyTin: 1 }, { where: { id: binhLuan.nguoiBinhLuanId } });
      }
     
      await guiThongBao(req, binhLuan.nguoiBinhLuanId, 'LIKE_COMMENT', `/thread/${binhLuan.baiVietId}`, `đã thích bình luận của bạn`);
      
      res.json({ liked: true, thongDiep: 'Đã thích bình luận' });
    }
  } catch (err) {
    res.status(500).json({ loi: err.message });
  }
};


const xuLyBookmark = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const existing = await Bookmark.findOne({ where: { baiVietId: id, userId } });

    if (existing) {
      await existing.destroy();
      res.json({ bookmarked: false, thongDiep: 'Đã bỏ lưu bài viết' });
    } else {
      await Bookmark.create({ baiVietId: id, userId });
      res.json({ bookmarked: true, thongDiep: 'Đã lưu bài viết' });
    }
  } catch (err) {
    res.status(500).json({ loi: err.message });
  }
};


const layDanhSachDaLuu = async (req, res) => {
  try {
    const userId = req.user.id;
    const list = await Bookmark.findAll({
      where: { userId },
      include: [
        {
          model: BaiViet,
          include: [
             { model: NguoiDung, as: 'tacGia', attributes: ['tenDangNhap', 'anhDaiDien'] },
             { model: HinhAnh, as: 'dsAnh', limit: 1 } 
          ]
        }
      ],
      order: [['createdAt', 'DESC']]
    });
    

    const result = list.map(item => item.BaiViet);
    res.json(result);
  } catch (err) {
    res.status(500).json({ loi: err.message });
  }
};

module.exports = { 
  layDanhSachBaiViet, layChiTietBaiViet, taoBaiViet, 
  khoaBaiViet, xoaBaiViet, diChuyenBaiViet ,taoBinhLuan ,
  thichBaiViet, thichBinhLuan, xuLyBookmark, layDanhSachDaLuu
};