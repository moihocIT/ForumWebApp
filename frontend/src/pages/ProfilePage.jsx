import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
// [MỚI] Import threadApi
import userApi from '../api/userApi';
import threadApi from '../api/threadApi'; 
import { useAuth } from '../context/AuthContext';
// [MỚI] Thêm icon Bookmark
import { Mail, Calendar, Edit3, MessageCircle, Camera, Upload, Trophy, Bookmark } from 'lucide-react';
import { toast } from 'react-toastify';

const ProfilePage = ({onChatStart}) => {
  const { id } = useParams();
  const { nguoiDung, capNhatNguoiDung } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  
  const [hoTen, setHoTen] = useState('');
  const [fileAnh, setFileAnh] = useState(null);
  const [previewAnh, setPreviewAnh] = useState(''); 

  const [activeTab, setActiveTab] = useState('my_posts'); 
  const [savedPosts, setSavedPosts] = useState([]);

  const isMe = nguoiDung && nguoiDung.id === parseInt(id);

  const getImageUrl = (path) => {
      if (!path) return null;
      if (path.startsWith('http')) return path;
      let cleanPath = path.replace(/\\/g, '/');
      if (cleanPath.startsWith('/')) cleanPath = cleanPath.substring(1);
      return `http://localhost:5000/${cleanPath}`; 
  };

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const res = await userApi.layThongTin(id);
        setProfile(res);
        setHoTen(res.hoTen || '');
        setPreviewAnh(res.anhDaiDien || '');
      } catch (error) {
        toast.error("Không tìm thấy người dùng");
        navigate('/');
      }
    };
    loadProfile();
  }, [id, navigate]);

  const handleTabChange = async (tab) => {
      setActiveTab(tab);
      if (tab === 'saved' && savedPosts.length === 0) {
          try {
              const res = await threadApi.layDanhSachBookmark(); 
              setSavedPosts(res);
          } catch (e) {
              console.error("Lỗi lấy bookmark:", e);
          }
      }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) { setFileAnh(file); setPreviewAnh(URL.createObjectURL(file)); }
  };

  const getRank = (points) => {
    if (points < 10) return { title: 'Tân binh', color: 'bg-gray-400' };
    if (points < 50) return { title: 'Tích cực', color: 'bg-green-500' };
    if (points < 200) return { title: 'Chuyên gia', color: 'bg-blue-500' };
    if (points < 500) return { title: 'Lão làng', color: 'bg-purple-500' };
    return { title: 'Huyền thoại', color: 'bg-yellow-500' };
  };

  const handleUpdate = async () => {
   
     try {
        const formData = new FormData();
        formData.append('hoTen', hoTen);
        if (fileAnh) formData.append('anhDaiDien', fileAnh);
        const res = await userApi.capNhatThongTin(formData);
        setProfile(prev => ({ ...prev, hoTen: res.user.hoTen, anhDaiDien: res.user.anhDaiDien }));
        if (isMe) capNhatNguoiDung({ hoTen: res.user.hoTen, anhDaiDien: res.user.anhDaiDien });
        setIsEditing(false); setFileAnh(null); toast.success("Cập nhật hồ sơ thành công!");
     } catch (error) { toast.error("Lỗi cập nhật"); }
  };

  if (!profile) return <div className="p-8 text-center">Loading Profile...</div>;

  const displayPosts = activeTab === 'my_posts' ? profile.dsBaiViet : savedPosts;

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
       
        <div className="h-40 bg-gradient-to-r from-blue-500 to-cyan-400 relative">
            <Link to="/leaderboard" className="absolute top-4 right-4 bg-white/20 hover:bg-white/30 text-white px-3 py-1.5 rounded-lg backdrop-blur-sm transition flex items-center gap-2 text-sm font-bold border border-white/40">
                <Trophy size={16} className="text-yellow-300 fill-yellow-300"/> Bảng Phong Thần
            </Link>
        </div>
        
        <div className="px-8 pb-8">
        
          <div className="flex flex-col md:flex-row items-start md:items-start -mt-12 mb-6 gap-6">
            <div className="relative group">
                <img src={previewAnh || 'https://img.freepik.com/free-vector/blue-circle-with-white-user_78370-4707.jpg?semt=ais_hybrid&w=740&q=80'} alt="Avatar" className="w-32 h-32 rounded-full border-4 border-white shadow-md bg-white object-cover"/>
                {isEditing && (<label className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-full cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity text-white"><Camera size={24}/><input type="file" hidden onChange={handleFileChange} accept="image/*"/></label>)}
            </div>
            <div className="flex-1 md:mt-14">
              <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
                {profile.hoTen || profile.tenDangNhap}
                {isMe && !isEditing && (<button onClick={() => setIsEditing(true)} className="text-gray-400 hover:text-blue-600 p-1 hover:bg-gray-100 rounded-full transition"><Edit3 size={18}/></button>)}
              </h1>
              <p className="text-gray-500">@{profile.tenDangNhap} • {profile.vaiTro.toUpperCase()}</p>
              {!isMe && (
              <button 
                 onClick={() => onChatStart(profile)} 
                 className="mt-3 bg-blue-600 hover:bg-blue-700 text-white px-4 py-1.5 rounded-lg flex items-center gap-2 text-sm font-bold shadow-sm transition"
              >
                  <MessageCircle size={16} /> Nhắn tin
              </button>
          )}
            </div>
            <div className="flex gap-4 text-center md:mt-14 w-full md:w-auto justify-center md:justify-end">
               <div className="px-4 py-2 bg-gray-50 rounded-lg border flex flex-col items-center min-w-[100px]">
                  <div className="text-xl font-bold text-blue-600 mb-1">{profile.uyTin}</div>
                  <div className="text-xs text-gray-500 uppercase font-semibold mb-1">Uy tín</div>
                  <span className={`text-[10px] text-white px-2 py-0.5 rounded-full font-bold ${getRank(profile.uyTin).color}`}>{getRank(profile.uyTin).title}</span>
               </div>
               <div className="px-4 py-2 bg-gray-50 rounded-lg border">
                 <div className="text-xl font-bold text-gray-800">{profile.dsBaiViet?.length || 0}</div>
                 <div className="text-xs text-gray-500 uppercase font-semibold">Bài viết</div>
               </div>
            </div>
          </div>

        
          {isEditing && isMe && (
            <div className="bg-blue-50 p-6 rounded-xl mb-6 border border-blue-100 animate-fade-in">
              
               <div className="mb-4"><label className="block text-sm font-medium mb-1 text-gray-700">Họ tên hiển thị</label><input className="w-full border p-2.5 rounded-lg bg-white" value={hoTen} onChange={e => setHoTen(e.target.value)}/></div>
               <div className="flex gap-3"><button onClick={handleUpdate} className="bg-blue-600 text-white px-5 py-2 rounded-lg font-bold">Lưu</button><button onClick={() => setIsEditing(false)} className="bg-white text-gray-700 border px-5 py-2 rounded-lg">Hủy</button></div>
            </div>
          )}

          {!isEditing && (
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-gray-700 mb-8 p-4 bg-gray-50 rounded-xl border border-gray-100">
                <div className="flex items-center gap-3"><div className="p-2 bg-white rounded-lg shadow-sm"><Mail size={18} className="text-blue-500"/></div><span>{profile.email}</span></div>
                <div className="flex items-center gap-3"><div className="p-2 bg-white rounded-lg shadow-sm"><Calendar size={18} className="text-green-500"/></div><span>Tham gia: {new Date(profile.createdAt).toLocaleDateString('vi-VN')}</span></div>
             </div>
          )}

         
          <div className="border-b mb-4 flex gap-6">
              <button 
                onClick={() => handleTabChange('my_posts')}
                className={`pb-3 font-bold flex items-center gap-2 transition ${activeTab === 'my_posts' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
              >
                <MessageCircle size={18}/> Bài viết của tôi
              </button>
              
             
              {isMe && (
                  <button 
                    onClick={() => handleTabChange('saved')}
                    className={`pb-3 font-bold flex items-center gap-2 transition ${activeTab === 'saved' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
                  >
                    <Bookmark size={18}/> Đã lưu
                  </button>
              )}
          </div>

          <div className="space-y-3">
            {displayPosts && displayPosts.length > 0 ? (
              displayPosts.map(bv => (
                <div key={bv.id} className="p-4 border border-gray-100 rounded-xl hover:bg-gray-50 cursor-pointer transition shadow-sm hover:shadow-md bg-white flex gap-4" onClick={() => navigate(`/thread/${bv.id}`)}>
                  
                   {activeTab === 'saved' && (
                       <img 
                         src={getImageUrl(bv.tacGia?.anhDaiDien) || 'https://img.freepik.com/free-vector/blue-circle-with-white-user_78370-4707.jpg?semt=ais_hybrid&w=740&q=80'} 
                         className="w-10 h-10 rounded-full border border-gray-200 object-cover flex-shrink-0"
                         alt="ava"
                       />
                   )}
                   <div className="flex-1 min-w-0">
                       <div className="font-bold text-lg text-gray-800 mb-1 line-clamp-1">{bv.tieuDe}</div>
                       <div className="text-xs text-gray-500 flex items-center gap-2">
                           {activeTab === 'saved' && <span className="font-semibold text-gray-700">{bv.tacGia?.tenDangNhap} • </span>}
                           <Calendar size={12}/> {new Date(bv.createdAt).toLocaleString('vi-VN')}
                       </div>
                   </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-gray-400 bg-gray-50 rounded-xl border border-dashed border-gray-200">
                  {activeTab === 'my_posts' ? 'Chưa có bài viết nào.' : 'Bạn chưa lưu bài viết nào.'}
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};

export default ProfilePage;