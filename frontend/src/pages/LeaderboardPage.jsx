import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import userApi from '../api/userApi';
import { Trophy, Crown, Medal, Star, User,  } from 'lucide-react';

const LeaderboardPage = () => {
  const [users, setUsers] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const loadLeaderboard = async () => {
      try {
        const res = await userApi.layBangXepHang();
        setUsers(res);
      } catch (e) { console.error(e); }
    };
    loadLeaderboard();
  }, []);

  const getImageUrl = (path) => {
      if (!path) return 'https://via.placeholder.com/150';
      if (path.startsWith('http')) return path;
      
      let cleanPath = path.replace(/\\/g, '/');
      if (cleanPath.startsWith('/')) {
          cleanPath = cleanPath.substring(1);
      }
      return `http://localhost:5000/${cleanPath}`; 
  };

  const TopRankAvatar = ({ user, rank }) => {
      if (!user) return null;
      
      const size = rank === 1 ? "w-24 h-24" : "w-20 h-20";
      const borderColor = rank === 1 ? "border-yellow-400" : rank === 2 ? "border-gray-300" : "border-orange-400";
      const iconColor = rank === 1 ? "text-yellow-500" : rank === 2 ? "text-gray-400" : "text-orange-500";
      
      return (
          <div 
            className="flex flex-col items-center cursor-pointer group" 
            onClick={() => navigate(`/profile/${user.id}`)}
          >
              <div className="relative mb-3 transition transform group-hover:-translate-y-2">
                  <div className={`rounded-full p-1 border-4 ${borderColor} bg-white shadow-lg`}>
                      <img 
                          src={getImageUrl(user.anhDaiDien)} 
                          alt={user.tenDangNhap} 
                          className={`${size} rounded-full object-cover`}
                      />
                  </div>
                  {rank === 1 && (
                      <div className="absolute -top-6 left-1/2 transform -translate-x-1/2">
                          <Crown size={32} className="text-yellow-500 fill-yellow-500 animate-bounce" />
                      </div>
                  )}
                  <div className={`absolute -bottom-3 left-1/2 transform -translate-x-1/2 w-8 h-8 rounded-full flex items-center justify-center text-white font-bold shadow-md ${rank === 1 ? 'bg-yellow-500' : rank === 2 ? 'bg-gray-400' : 'bg-orange-500'}`}>
                      {rank}
                  </div>
              </div>
              <h3 className="font-bold text-gray-800 text-lg mt-2 truncate max-w-[150px] text-center">{user.tenDangNhap}</h3>
              <div className="flex items-center gap-1 text-blue-600 font-bold bg-blue-50 px-3 py-1 rounded-full text-sm mt-1">
                  <Star size={14} className="fill-blue-600"/> {user.uyTin}
              </div>
          </div>
      );
  };

  return (
    <div className="min-h-screen bg-gray-50 py-10 [background-image:radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px]">
      <div className="container mx-auto px-4 max-w-4xl">
        
        <div className="text-center mb-12">
          <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-yellow-500 via-orange-500 to-red-500 flex justify-center items-center gap-3 drop-shadow-sm">
              <Trophy size={48} className="text-yellow-500 fill-yellow-100 stroke-2" /> 
              BẢNG XẾP HẠNG
          </h1>
          <p className="text-gray-500 mt-3 text-lg font-medium">Vinh danh những thành viên ưu tú nhất cộng đồng</p>
        </div>

        {users.length > 0 && (
            <div className="flex justify-center items-end gap-4 md:gap-12 mb-12">
               
                <div className="order-1 transform translate-y-4">
                    {users[1] && <TopRankAvatar user={users[1]} rank={2} />}
                </div>
               
                <div className="order-2 transform -translate-y-4 z-10">
                    {users[0] && <TopRankAvatar user={users[0]} rank={1} />}
                </div>

                <div className="order-3 transform translate-y-4">
                    {users[2] && <TopRankAvatar user={users[2]} rank={3} />}
                </div>
            </div>
        )}

        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
            <div className="p-4 bg-gray-50 border-b font-bold text-gray-500 flex text-sm uppercase tracking-wider">
                <div className="w-16 text-center">Hạng</div>
                <div className="flex-1">Thành viên</div>
                <div className="w-32 text-right pr-4">Điểm uy tín</div>
            </div>

            {users.slice(3).map((user, index) => (
                <div 
                    key={user.id} 
                    className="flex items-center p-4 border-b last:border-0 hover:bg-blue-50/50 transition cursor-pointer group"
                    onClick={() => navigate(`/profile/${user.id}`)}
                >
                    <div className="w-16 text-center font-bold text-gray-400 text-lg">
                        #{index + 4}
                    </div>
                    
                    <div className="flex-1 flex items-center gap-4">
                        <img 
                            src={getImageUrl(user.anhDaiDien)} 
                            className="w-10 h-10 rounded-full object-cover border border-gray-200 group-hover:border-blue-400 transition" 
                            alt={user.tenDangNhap}
                        />
                        <div>
                            <h4 className="font-bold text-gray-800 group-hover:text-blue-600 transition">{user.tenDangNhap}</h4>
                            <span className="text-xs text-gray-400 flex items-center gap-1">
                                <User size={12}/> {user.vaiTro}
                            </span>
                        </div>
                    </div>

                    <div className="w-32 text-right pr-4">
                        <span className="font-bold text-gray-700 bg-gray-100 px-3 py-1 rounded-full group-hover:bg-blue-100 group-hover:text-blue-700 transition">
                            {user.uyTin}
                        </span>
                    </div>
                </div>
            ))}

            {users.length === 0 && (
                <div className="p-10 text-center text-gray-500">
                    Chưa có dữ liệu xếp hạng.
                </div>
            )}
        </div>

      </div>
    </div>
  );
};

export default LeaderboardPage;