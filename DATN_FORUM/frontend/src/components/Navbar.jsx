import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import notificationApi from '../api/notificationApi';
import { LogOut, MessageSquare, Bell, Trash2 } from 'lucide-react';
import { toast } from 'react-toastify';

const Navbar = () => {
  const { nguoiDung, hamDangXuat } = useAuth();
  const socket = useSocket();
  const navigate = useNavigate();
  const [thongBao, setThongBao] = useState([]);
  const [hienThongBao, setHienThongBao] = useState(false);
  const [soThongBaoChuaDoc, setSoThongBaoChuaDoc] = useState(0);

  const getImageUrl = (path) => {
    if (!path) return 'https://img.freepik.com/free-vector/blue-circle-with-white-user_78370-4707.jpg?semt=ais_hybrid&w=740&q=80'; 
    if (path.startsWith('http')) return path;
    let cleanPath = path.replace(/\\/g, '/');
    
    if (cleanPath.startsWith('/')) {
        cleanPath = cleanPath.substring(1);
    }
    return `http://localhost:5000/${cleanPath}`; 
};

  useEffect(() => {
    if (nguoiDung) {
      console.log("Current User Data:", nguoiDung);
      const fetchNotifications = async () => {
        try {
          const res = await notificationApi.layDanhSach();
          setThongBao(res);
          const count = res.filter(tb => !tb.daXem).length;
          setSoThongBaoChuaDoc(count);
        } catch (error) {
          console.error("Lỗi lấy thông báo:", error);
        }
      };
      fetchNotifications();
    }
  }, [nguoiDung]);

  useEffect(() => {
    if (!socket) return;

    socket.on('nhan_thong_bao', (newNoti) => {
      
      toast.info(`🔔 ${newNoti.nguoiGui?.tenDangNhap} ${newNoti.noiDungNgan}`);

      setThongBao((prev) => [newNoti, ...prev]);
      setSoThongBaoChuaDoc(prev => prev + 1);
    });

    return () => socket.off('nhan_thong_bao');
  }, [socket]);

  const handleToggleNotify = async () => {
    if (!hienThongBao && soThongBaoChuaDoc > 0) {
        try {
            await notificationApi.danhDauDaXem();
            setSoThongBaoChuaDoc(0);
        } catch (e) {}
    }
    setHienThongBao(!hienThongBao);
  };

  const handleClearAll = async () => {
    if (thongBao.length === 0) return;
    
   
    if (!window.confirm("Bạn có chắc muốn xóa toàn bộ thông báo?")) return;

    try {
        await notificationApi.xoaTatCa();
        setThongBao([]); 
        setSoThongBaoChuaDoc(0); 
        toast.success("Đã xóa tất cả thông báo");
    } catch (error) {
        console.error("Lỗi xóa thông báo:", error);
        toast.error("Không thể xóa thông báo lúc này");
    }
  };

  const xuLyDangXuat = () => {
    hamDangXuat();
    navigate('/login');
  };

  return (
    <nav className="bg-white shadow-sm border-b sticky top-0 z-50">
      <div className="container mx-auto px-4 h-16 flex justify-between items-center">
        <Link to="/" className="flex items-center gap-2 text-xl font-bold text-blue-600">
          <MessageSquare /> DATN_FORUM
        </Link>

        <div className="flex items-center gap-4">
          {nguoiDung ? (
            <>
            
              <div className="relative">
                <button 
                  className="text-gray-600 hover:text-blue-600 relative p-1 transition"
                  onClick={handleToggleNotify}
                >
                  <Bell size={20} />
                  {soThongBaoChuaDoc > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold animate-bounce">
                      {soThongBaoChuaDoc}
                    </span>
                  )}
                </button>

          
                {hienThongBao && (
                  <div className="absolute right-0 mt-2 w-80 bg-white border rounded-xl shadow-xl z-50 overflow-hidden animate-fade-in">
                    <div className="p-3 border-b font-bold text-gray-700 bg-gray-50 flex justify-between items-center">
                        <span>Thông báo</span>
                        
                        {/* [MỚI] Nút chức năng ở header dropdown */}
                        <div className="flex items-center gap-3 text-xs">
                             <span 
                                className="text-blue-600 cursor-pointer hover:underline" 
                                onClick={() => setSoThongBaoChuaDoc(0)}
                             >
                                Đã đọc
                             </span>
                             {thongBao.length > 0 && (
                                <span 
                                    className="text-red-500 cursor-pointer flex items-center gap-1 hover:underline" 
                                    onClick={handleClearAll}
                                    title="Xóa tất cả"
                                >
                                    <Trash2 size={12}/> Xóa
                                </span>
                             )}
                        </div>
                    </div>
                    
                    <div className="max-h-80 overflow-y-auto">
                      {thongBao.length === 0 ? (
                        <div className="p-4 text-sm text-gray-500 text-center">Không có thông báo mới</div>
                      ) : (
                        thongBao.map((tb) => (
                          <div 
                            key={tb.id} 
                            onClick={() => {
                                setHienThongBao(false);
                                navigate(tb.lienKet);
                            }}
                            className={`p-3 border-b last:border-0 text-sm cursor-pointer flex gap-3 hover:bg-blue-50 transition ${!tb.daXem ? 'bg-blue-50/30' : 'bg-white'}`}
                          >
                            <img 
                                src={getImageUrl(tb.nguoiGui?.anhDaiDien) || 'https://via.placeholder.com/32'} 
                                className="w-8 h-8 rounded-full border mt-1 object-cover"
                                alt="ava"
                            />
                            <div>
                                <p>
                                    <span className="font-bold text-gray-800">{tb.nguoiGui?.tenDangNhap}</span> 
                                    <span className="text-gray-600"> {tb.noiDungNgan}</span>
                                </p>
                                <span className="text-xs text-gray-400">{new Date(tb.createdAt).toLocaleString()}</span>
                            </div>
                            {!tb.daXem && <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 shrink-0"></div>}
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

             
              <Link 
                to={`/profile/${nguoiDung.id}`} 
                className="flex items-center gap-2 hover:bg-gray-100 p-1.5 rounded-lg transition group"
                title="Trang cá nhân"
              >
                <img 
                  src={getImageUrl(nguoiDung.anhDaiDien) || 'https://via.placeholder.com/32'}
                  alt="Avatar" 
                  className="w-8 h-8 rounded-full border border-gray-200 object-cover group-hover:border-blue-400 transition"
                />
                <span className="text-gray-700 font-medium hidden sm:block group-hover:text-blue-600">
                  Chào, {nguoiDung.hoTen || nguoiDung.tenDangNhap}
                </span>
              </Link>

              {nguoiDung.vaiTro === 'admin' && (
                <Link to="/admin" className="text-sm bg-gray-100 px-3 py-1 rounded hover:bg-gray-200">
                  Admin CP
                </Link>
              )}
              <button 
                onClick={xuLyDangXuat}
                className="flex items-center gap-1 text-red-500 hover:bg-red-50 px-3 py-1 rounded transition"
                title="Đăng xuất"
              >
                <LogOut size={18} />
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-gray-600 hover:text-blue-600 font-medium">Đăng nhập</Link>
              <Link to="/register" className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition">
                Đăng ký
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;