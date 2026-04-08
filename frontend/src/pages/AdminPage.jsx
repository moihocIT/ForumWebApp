import React, { useEffect, useState } from 'react';
import adminApi from '../api/adminApi';
import categoryApi from '../api/categoryApi';
import reportApi from '../api/reportApi'; 
import threadApi from '../api/threadApi'; 
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { Users, FolderPlus, Shield, Activity, Search, Save, ChevronRight, AlertTriangle, Lock, Trash2, CheckCircle, ExternalLink } from 'lucide-react';

const AdminPage = () => {
  const { nguoiDung } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('users');
  const [dsUsers, setDsUsers] = useState([]);
  const [dsChuyenMuc, setDsChuyenMuc] = useState([]);
  const [dsBaoCao, setDsBaoCao] = useState([]);
  
  const [newCat, setNewCat] = useState({ tenChuyenMuc: '', slug: '', moTa: '', parentId: '' });

  useEffect(() => {
    if (!nguoiDung) return;

    console.log("Thông tin User hiện tại:", nguoiDung); 
    const role = nguoiDung.role || nguoiDung.vaiTro;
    if (role !== 'admin') {
      toast.error(`Bạn không có quyền Admin (Role hiện tại: ${role})`);
      navigate('/');
      return;
    }

    loadData();
  }, [nguoiDung, navigate]);

  const loadData = async () => {
    try {
      const [users, cats, reports] = await Promise.all([
        adminApi.layDanhSachUser(),
        categoryApi.layCayChuyenMuc(),
        reportApi.layDanhSach()
      ]);
      setDsUsers(users);
      setDsChuyenMuc(cats);
      setDsBaoCao(reports);
    } catch (error) {
      console.error("Lỗi tải dữ liệu Admin:", error);
    }
  };

  const handleUpdateReportStatus = async (id, status) => {
      try {
          await reportApi.capNhatTrangThai(id, status);
          toast.success(status === 'da_xu_ly' ? "Đã xử lý & Gửi thông báo cho user" : "Đã cập nhật");
          loadData();
      } catch (e) { 
          console.error(e);
          toast.error("Lỗi cập nhật: " + (e.response?.data?.loi || "Không rõ")); 
      }
  };

  const getThreadIdFromLink = (link) => {
      try {
          const parts = link.split('/thread/');
          if (parts.length > 1) {
              const idPart = parts[1].split('/')[0];
              return parseInt(idPart);
          }
          return null;
      } catch (e) { return null; }
  };

  const handleQuickLock = async (link) => {
      const threadId = getThreadIdFromLink(link);
      if (!threadId) return toast.error("Không tìm thấy ID bài viết từ link này");
      
      if(window.confirm("Bạn chắc chắn muốn KHÓA bài viết này?")) {
          try {
              await threadApi.khoaBaiViet(threadId);
              toast.success("Đã khóa bài viết");
          } catch(e) { toast.error("Lỗi khóa bài"); }
      }
  };

  const handleQuickDelete = async (link, reportId) => {
      const threadId = getThreadIdFromLink(link);
      if (!threadId) return toast.error("Không tìm thấy ID bài viết");

      if(window.confirm("CẢNH BÁO: Bạn có chắc chắn xóa bài viết này không?")) {
          try {
              
              await threadApi.xoaBaiViet(threadId);
              toast.success("Đã xóa bài viết thành công");

             
              if (reportId) {
                  await handleUpdateReportStatus(reportId, 'da_xu_ly');
              } else {
                 
                  loadData();
              }
          } catch(e) { 
              console.error(e);
              toast.error("Lỗi xóa bài: " + (e.response?.data?.loi || "Có thể bài viết có ràng buộc dữ liệu")); 
          }
      }
  };

  const toSlug = (str) => {
    return str.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').replace(/\s+/g, '-').replace(/[^\w\-]+/g, '').replace(/\-\-+/g, '-').replace(/^-+/, '').replace(/-+$/, '');
  };

  const handleNameChange = (e) => {
    const value = e.target.value;
    setNewCat(prev => ({ ...prev, tenChuyenMuc: value, slug: toSlug(value) }));
  };

  const handleChangeRole = async (userId, newRole) => {
    try {
      await adminApi.capNhatVaiTro(userId, newRole);
      toast.success("Cập nhật vai trò thành công");
      loadData();
    } catch (error) { toast.error("Lỗi cập nhật"); }
  };

  const handleAssignMod = async (userId, catId) => {
    try {
      await adminApi.ganModVaoChuyenMuc(userId, catId);
      toast.success("Đã gán Mod quản lý chuyên mục");
      loadData();
    } catch (error) { toast.error(error.response?.data?.loi || "Lỗi gán quyền"); }
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...newCat, parentId: newCat.parentId || null };
      await adminApi.taoChuyenMuc(payload);
      toast.success("Tạo chuyên mục thành công");
      setNewCat({ tenChuyenMuc: '', slug: '', moTa: '', parentId: '' });
      loadData();
    } catch (error) { toast.error("Lỗi tạo chuyên mục"); }
  };

  if (!nguoiDung) return null; 

  return (
    <div className="container mx-auto px-4 py-8 bg-gray-50 min-h-screen">
      <div className="flex items-center justify-between mb-8">
        <div>
           <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
             <Shield className="text-blue-600" size={32} /> Quản Trị Hệ Thống
           </h1>
           <p className="text-gray-500 mt-1">Xin chào {nguoiDung?.ten}, chúc bạn một ngày làm việc hiệu quả.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
           <div><p className="text-sm text-gray-500 font-medium">Tổng thành viên</p><h3 className="text-2xl font-bold text-gray-800">{dsUsers.length}</h3></div>
           <div className="p-3 bg-blue-50 text-blue-600 rounded-lg"><Users size={24}/></div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
           <div><p className="text-sm text-gray-500 font-medium">Báo cáo chờ xử lý</p><h3 className="text-2xl font-bold text-red-600">{dsBaoCao.filter(r => r.trangThai === 'cho_xu_ly').length}</h3></div>
           <div className="p-3 bg-red-50 text-red-600 rounded-lg"><AlertTriangle size={24}/></div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
           <div><p className="text-sm text-gray-500 font-medium">Trạng thái Server</p><h3 className="text-2xl font-bold text-green-500">Online</h3></div>
           <div className="p-3 bg-purple-50 text-purple-600 rounded-lg"><Activity size={24}/></div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="flex border-b overflow-x-auto">
          <button className={`px-6 py-4 font-bold flex items-center gap-2 transition-colors whitespace-nowrap ${activeTab === 'users' ? 'border-b-2 border-blue-600 text-blue-600 bg-blue-50/50' : 'text-gray-500 hover:bg-gray-50'}`} onClick={() => setActiveTab('users')}>
            <Users size={18}/> Quản lý Thành viên
          </button>
          <button className={`px-6 py-4 font-bold flex items-center gap-2 transition-colors whitespace-nowrap ${activeTab === 'categories' ? 'border-b-2 border-blue-600 text-blue-600 bg-blue-50/50' : 'text-gray-500 hover:bg-gray-50'}`} onClick={() => setActiveTab('categories')}>
            <FolderPlus size={18}/> Quản lý Chuyên mục
          </button>
          <button className={`px-6 py-4 font-bold flex items-center gap-2 transition-colors whitespace-nowrap ${activeTab === 'reports' ? 'border-b-2 border-blue-600 text-blue-600 bg-blue-50/50' : 'text-gray-500 hover:bg-gray-50'}`} onClick={() => setActiveTab('reports')}>
            <AlertTriangle size={18}/> Báo cáo & Vi phạm
          </button>
        </div>

        <div className="p-6">
          {activeTab === 'users' && (
            <div className="overflow-x-auto">
              <div className="mb-4 flex justify-between items-center">
                 <div className="relative"><input placeholder="Tìm kiếm thành viên..." className="pl-10 pr-4 py-2 border rounded-lg w-64 focus:ring-2 focus:ring-blue-500 outline-none" /><Search className="absolute left-3 top-2.5 text-gray-400" size={18}/></div>
                 <span className="text-sm text-gray-500">Hiển thị {dsUsers.length} kết quả</span>
              </div>
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 text-gray-600 text-sm uppercase tracking-wider">
                    <th className="p-4 border-b font-semibold rounded-tl-lg">ID</th>
                    <th className="p-4 border-b font-semibold">Thông tin</th>
                    <th className="p-4 border-b font-semibold">Vai trò</th>
                    <th className="p-4 border-b font-semibold rounded-tr-lg">Phân quyền Mod</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {dsUsers.map(u => (
                    <tr key={u.id} className="hover:bg-gray-50 transition-colors">
                      <td className="p-4 text-gray-500">#{u.id}</td>
                      <td className="p-4"><div className="font-bold text-gray-800">{u.tenDangNhap}</div><div className="text-sm text-gray-500">{u.email}</div></td>
                      <td className="p-4">
                        <select value={u.vaiTro} className={`border rounded-lg px-3 py-1.5 text-sm font-medium outline-none focus:ring-2 focus:ring-blue-500 ${u.vaiTro === 'admin' ? 'bg-red-50 text-red-700 border-red-200' : u.vaiTro === 'mod' ? 'bg-blue-50 text-blue-700 border-blue-200' : 'bg-gray-50 text-gray-700 border-gray-200'}`} onChange={(e) => handleChangeRole(u.id, e.target.value)}>
                          <option value="member">Member</option><option value="mod">Moderator</option><option value="admin">Administrator</option>
                        </select>
                      </td>
                      <td className="p-4">
                        {u.vaiTro === 'mod' ? (
                          <div className="flex gap-2 items-center">
                            <select className="border rounded-lg px-3 py-1.5 text-sm w-48 outline-none focus:ring-2 focus:ring-blue-500" onChange={(e) => handleAssignMod(u.id, e.target.value)}>
                              <option value="">-- Chọn chuyên mục --</option>
                              {dsChuyenMuc.map(c => (<optgroup key={c.id} label={c.tenChuyenMuc}>{c.children?.map(child => (<option key={child.id} value={child.id}>{child.tenChuyenMuc}</option>))}</optgroup>))}
                            </select>
                          </div>
                        ) : (<span className="text-gray-400 text-sm italic">Cần set Mod trước</span>)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'categories' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-1">
                <div className="bg-gray-50 p-6 rounded-xl border border-gray-200 sticky top-4">
                  <h3 className="font-bold text-lg mb-4 flex items-center gap-2 text-gray-800"><FolderPlus size={20} className="text-blue-600"/> Thêm chuyên mục</h3>
                  <form onSubmit={handleCreateCategory} className="space-y-4">
                    <div><label className="block text-sm font-semibold text-gray-700 mb-1">Tên chuyên mục</label><input className="w-full border border-gray-300 px-3 py-2 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition" value={newCat.tenChuyenMuc} onChange={handleNameChange} placeholder="Ví dụ: Lập trình Web" required /></div>
                    <div><label className="block text-sm font-semibold text-gray-700 mb-1">Slug (URL)</label><input className="w-full border border-gray-300 px-3 py-2 rounded-lg bg-gray-100 text-gray-600 outline-none" value={newCat.slug} readOnly placeholder="tu-dong-tao-slug" /></div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1">Chuyên mục cha</label>
                      <select className="w-full border border-gray-300 px-3 py-2 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" value={newCat.parentId} onChange={e => setNewCat({...newCat, parentId: e.target.value})}>
                        <option value="">-- Là mục gốc (Root) --</option>{dsChuyenMuc.map(c => (<option key={c.id} value={c.id}>{c.tenChuyenMuc}</option>))}
                      </select>
                    </div>
                    <button className="w-full bg-blue-600 text-white py-2.5 rounded-lg font-bold hover:bg-blue-700 flex items-center justify-center gap-2 transition shadow-sm hover:shadow"><Save size={18}/> Lưu Chuyên Mục</button>
                  </form>
                </div>
              </div>
              <div className="lg:col-span-2">
                 <h3 className="font-bold text-lg mb-4 text-gray-800">Cấu trúc diễn đàn</h3>
                 <div className="bg-white border rounded-xl shadow-sm overflow-hidden">
                   {dsChuyenMuc.length === 0 ? (<div className="p-8 text-center text-gray-500">Chưa có chuyên mục nào.</div>) : (
                     <div className="divide-y divide-gray-100">
                        {dsChuyenMuc.map(parent => (
                          <div key={parent.id} className="p-4 hover:bg-gray-50 transition-colors">
                            <div className="flex items-center gap-3 mb-2">
                              <span className="p-2 bg-blue-100 text-blue-600 rounded-lg"><FolderPlus size={20}/></span>
                              <div><h4 className="font-bold text-gray-800 text-lg">{parent.tenChuyenMuc}</h4><span className="text-xs text-gray-400 font-mono bg-gray-100 px-2 py-0.5 rounded">/{parent.slug}</span></div>
                            </div>
                            {parent.children?.length > 0 && (<div className="ml-12 mt-3 space-y-2 border-l-2 border-gray-200 pl-4">{parent.children.map(child => (<div key={child.id} className="flex items-center justify-between group p-2 rounded-lg hover:bg-white border border-transparent hover:border-gray-200"><div className="flex items-center gap-2"><ChevronRight size={16} className="text-gray-400"/><span className="font-medium text-gray-700">{child.tenChuyenMuc}</span></div><span className="text-xs text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">/{child.slug}</span></div>))}</div>)}
                            {(!parent.children || parent.children.length === 0) && (<div className="ml-12 text-sm text-gray-400 italic mt-1">Chưa có mục con</div>)}
                          </div>
                        ))}
                     </div>
                   )}
                 </div>
              </div>
            </div>
          )}

          {activeTab === 'reports' && (
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-gray-50 text-gray-600 text-sm uppercase">
                            <th className="p-4 border-b">Ngày</th>
                            <th className="p-4 border-b">Người báo cáo</th>
                            <th className="p-4 border-b">Lý do</th>
                            <th className="p-4 border-b">Nội dung / Link</th>
                            <th className="p-4 border-b">Trạng thái</th>
                            <th className="p-4 border-b text-right">Hành động</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {dsBaoCao.map(rp => (
                            <tr key={rp.id} className={`hover:bg-gray-50 ${rp.trangThai === 'da_xu_ly' ? 'opacity-50' : ''}`}>
                                <td className="p-4 text-sm text-gray-500">{new Date(rp.createdAt).toLocaleDateString()}</td>
                                <td className="p-4 font-medium">{rp.nguoiBaoCao?.tenDangNhap || "Ẩn danh"}</td>
                                <td className="p-4"><span className="bg-red-100 text-red-600 px-2 py-1 rounded text-xs font-bold">{rp.lyDo}</span></td>
                                <td className="p-4 max-w-xs">
                                    <a href={rp.lienKet} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline flex items-center gap-1 mb-1 font-bold">
                                        <ExternalLink size={14}/> Xem bài viết
                                    </a>
                                    <p className="text-sm text-gray-600 truncate" title={rp.moTa}>{rp.moTa}</p>
                                </td>
                                <td className="p-4">
                                    {rp.trangThai === 'cho_xu_ly' ? <span className="text-orange-500 font-bold text-sm">Chờ xử lý</span> : 
                                     rp.trangThai === 'da_xu_ly' ? <span className="text-green-600 font-bold text-sm">Đã xử lý</span> : 
                                     <span className="text-gray-500 text-sm">Đã bỏ qua</span>}
                                </td>
                                <td className="p-4 text-right">
                                    {rp.trangThai === 'cho_xu_ly' && (
                                        <div className="flex justify-end gap-2">
                                            <button 
                                                onClick={() => handleQuickLock(rp.lienKet)}
                                                className="p-2 bg-yellow-100 text-yellow-700 rounded hover:bg-yellow-200" 
                                                title="Khóa bài viết này"
                                            >
                                                <Lock size={16}/>
                                            </button>
                                            <button 
                                                onClick={() => handleQuickDelete(rp.lienKet, rp.id)}
                                                className="p-2 bg-red-100 text-red-700 rounded hover:bg-red-200" 
                                                title="Xóa bài viết này"
                                            >
                                                <Trash2 size={16}/>
                                            </button>
                                            <div className="w-px h-8 bg-gray-300 mx-1"></div>
                                            <button 
                                                onClick={() => handleUpdateReportStatus(rp.id, 'da_xu_ly')}
                                                className="p-2 bg-green-100 text-green-700 rounded hover:bg-green-200"
                                                title="Đánh dấu đã xong"
                                            >
                                                <CheckCircle size={16}/>
                                            </button>
                                        </div>
                                    )}
                                </td>
                            </tr>
                        ))}
                        {dsBaoCao.length === 0 && <tr><td colSpan="6" className="p-8 text-center text-gray-500">Chưa có báo cáo nào.</td></tr>}
                    </tbody>
                </table>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default AdminPage;