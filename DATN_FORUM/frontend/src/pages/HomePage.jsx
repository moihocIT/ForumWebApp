import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import threadApi from '../api/threadApi';
import categoryApi from '../api/categoryApi';
import userApi from '../api/userApi';
import { 
    MessageCircle, Pin, Lock, TrendingUp, Clock, Users, BarChart2, Hash, Eye, 
    Search, ChevronLeft, ChevronRight, RefreshCw, Calendar 
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';

const HomePage = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [dsBaiViet, setDsBaiViet] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1, page: 1 });
  const [loading, setLoading] = useState(false);

  const [dsChuyenMuc, setDsChuyenMuc] = useState([]);
  const [soLuongThanhVien, setSoLuongThanhVien] = useState(0);
  const [sidebarTrending, setSidebarTrending] = useState([]); 
  const [sidebarNewest, setSidebarNewest] = useState([]);    

  const [filter, setFilter] = useState({
      page: 1,
      limit: 5,
      keyword: '',
      chuyenMucId: null,
      sort: 'moi_nhat'
  });

  const [searchTerm, setSearchTerm] = useState('');

  const getImageUrl = (path) => {
       if (!path) return null;
       if (path.startsWith('http')) return path;
       let cleanPath = path.replace(/\\/g, '/');
       if (cleanPath.includes('uploads/')) cleanPath = cleanPath.substring(cleanPath.indexOf('uploads/'));
       if (cleanPath.startsWith('/')) cleanPath = cleanPath.substring(1);
       return `http://localhost:5000/${cleanPath}`; 
  };

  useEffect(() => {
      const loadSidebarData = async () => {
          try {
              const [resCat, resUserCount, resTrend, resNew] = await Promise.all([
                  categoryApi.layCayChuyenMuc(),
                  userApi.laySoLuongThanhVien(),
                  threadApi.layDanhSach({ limit: 5, sort: 'xu_huong' }), 
                  threadApi.layDanhSach({ limit: 5, sort: 'moi_nhat' })  
              ]);

              setDsChuyenMuc(resCat);
              setSoLuongThanhVien(resUserCount.soLuong);
              setSidebarTrending(resTrend.data);
              setSidebarNewest(resNew.data);
          } catch (e) { 
              console.error("Lỗi tải sidebar:", e); 
          }
      };
      loadSidebarData();
  }, []);

  useEffect(() => {
      const loadMainThreads = async () => {
          setLoading(true);
          try {
              const res = await threadApi.layDanhSach({
                  page: filter.page,
                  limit: filter.limit,
                  keyword: filter.keyword,
                  chuyenMucId: filter.chuyenMucId,
                  sort: filter.sort
              });
              
              setDsBaiViet(res.data);
              if (res.pagination) {
                  setPagination(res.pagination);
              }
              window.scrollTo({ top: 0, behavior: 'smooth' });
          } catch (error) {
              console.error("Lỗi tải bài viết chính:", error);
          } finally {
              setLoading(false);
          }
      };
      loadMainThreads();
  }, [filter]);

  useEffect(() => {
      const params = new URLSearchParams(location.search);
      const urlFilter = params.get('filter');
      
      if (urlFilter === 'trend') {
          setFilter(prev => ({ ...prev, sort: 'xu_huong', page: 1, chuyenMucId: null, keyword: '' }));
      } else if (urlFilter === 'new') {
          setFilter(prev => ({ ...prev, sort: 'moi_nhat', page: 1, chuyenMucId: null, keyword: '' }));
      }
  }, [location.search]);

  const handleSearch = (e) => {
      e.preventDefault();
      setFilter(prev => ({ ...prev, keyword: searchTerm, page: 1 }));
  };

  const handlePageChange = (newPage) => {
      if (newPage >= 1 && newPage <= pagination.totalPages) {
          setFilter(prev => ({ ...prev, page: newPage }));
      }
  };

  const handleChuyenMucChange = (id) => {
      setFilter(prev => ({ ...prev, chuyenMucId: id, page: 1, keyword: '' }));
  };

  const handleSortChange = (type) => {
      setFilter(prev => ({ ...prev, sort: type, page: 1 }));
  };
  
  const handleResetFilter = () => {
      setFilter({ page: 1, limit: 5, keyword: '', chuyenMucId: null, sort: 'moi_nhat' });
      setSearchTerm('');
      navigate('/');
  };

  const MiniThreadItem = ({ thread, rank }) => (
    <div className="flex gap-3 items-start p-2 hover:bg-gray-50 rounded-lg transition cursor-pointer group" onClick={() => navigate(`/thread/${thread.id}`)}>
        <div className="relative flex-shrink-0" onClick={(e) => e.stopPropagation()}>
            <Link to={`/profile/${thread.tacGia?.id}`}>
                <img 
                    src={getImageUrl(thread.tacGia?.anhDaiDien) || 'https://via.placeholder.com/32'} 
                    className="w-8 h-8 rounded-full border border-gray-200 mt-1 object-cover hover:border-blue-500 transition"
                    alt="ava"
                    onError={(e) => {e.target.src = 'https://via.placeholder.com/32'}}
                />
            </Link>
            {rank && (
                <span className={`absolute -top-1 -left-1 w-4 h-4 flex items-center justify-center text-[10px] font-bold text-white rounded-full ${rank === 1 ? 'bg-yellow-400' : rank === 2 ? 'bg-gray-400' : 'bg-orange-400'}`}>
                    {rank}
                </span>
            )}
        </div>
        <div className="flex-1 min-w-0">
            <h4 className="text-sm font-bold text-gray-800 line-clamp-2 group-hover:text-blue-600 leading-snug mb-1">
                {thread.tieuDe}
            </h4>
            <div className="flex items-center gap-2 text-[10px] text-gray-500">
                <Link 
                    to={`/profile/${thread.tacGia?.id}`} 
                    className="font-medium text-gray-700 truncate max-w-[60px] hover:text-blue-600 hover:underline"
                    onClick={(e) => e.stopPropagation()}
                >
                    {thread.tacGia?.tenDangNhap}
                </Link>
                <span>•</span>
                <span className="flex items-center gap-0.5"><Eye size={10}/> {thread.luotXem}</span>
                <span>•</span>
                <span className="bg-gray-100 px-1.5 rounded text-gray-600 truncate max-w-[70px]">{thread.chuyenMuc?.tenChuyenMuc}</span>
            </div>
        </div>
    </div>
  );

  return (
    <div className="container mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-4 gap-6">
      
      <div className="lg:col-span-1 space-y-6">
        <Link to="/create-thread" className="block w-full bg-blue-600 text-white text-center py-3 rounded-lg font-bold hover:bg-blue-700 shadow-md transition transform hover:-translate-y-0.5">
          + Đăng bài mới
        </Link>

        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <h3 className="font-bold text-gray-800 mb-3 border-b pb-2 flex items-center gap-2">
            <Hash size={18}/> Chuyên mục
          </h3>
          <ul className="space-y-1">
             <li onClick={handleResetFilter} className={`p-2 rounded cursor-pointer transition ${!filter.chuyenMucId ? 'bg-blue-50 text-blue-700 font-bold' : 'text-gray-700 hover:bg-gray-50'}`}>
                Tất cả
             </li>
             {dsChuyenMuc.map(cm => (
               <li key={cm.id}>
                 <div onClick={() => handleChuyenMucChange(cm.id)} className={`flex justify-between items-center p-2 rounded cursor-pointer transition ${filter.chuyenMucId === cm.id ? 'bg-blue-50 text-blue-700 font-bold' : 'text-gray-700 hover:bg-gray-50'}`}>
                    <span>{cm.tenChuyenMuc}</span>
                 </div>
                 {cm.children && cm.children.length > 0 && (
                   <ul className="pl-4 mt-1 space-y-1 border-l-2 border-gray-100 ml-2">
                     {cm.children.map(con => (
                       <li key={con.id} onClick={() => handleChuyenMucChange(con.id)} className={`p-1.5 rounded cursor-pointer transition text-sm ${filter.chuyenMucId === con.id ? 'text-blue-600 font-bold' : 'text-gray-500 hover:text-blue-500'}`}>
                         {con.tenChuyenMuc}
                       </li>
                     ))}
                   </ul>
                 )}
               </li>
             ))}
          </ul>
        </div>

        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
            <h3 className="font-bold text-gray-800 mb-3 border-b pb-2 flex items-center gap-2 text-orange-600">
                <TrendingUp size={18}/> Xu hướng tuần này
            </h3>
            <div className="space-y-1">
                {sidebarTrending.map((bv, idx) => (
                    <MiniThreadItem key={bv.id} thread={bv} rank={idx + 1} />
                ))}
            </div>
        </div>

        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
            <h3 className="font-bold text-gray-800 mb-3 border-b pb-2 flex items-center gap-2 text-green-600">
                <Clock size={18}/> Mới cập nhật
            </h3>
            <div className="space-y-1">
                {sidebarNewest.map((bv) => (
                    <MiniThreadItem key={bv.id} thread={bv} />
                ))}
            </div>
        </div>

        <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl p-5 text-white shadow-lg">
           <h3 className="font-bold text-lg mb-4 flex items-center gap-2 border-b border-white/20 pb-2">
                <BarChart2 size={20}/> Thống kê
           </h3>
           <div className="space-y-3 text-sm">
                <div className="flex justify-between items-center">
                    <span className="flex items-center gap-2 opacity-90"><MessageCircle size={16}/> Tổng bài viết:</span>
                    <span className="font-bold text-lg">{pagination.total}</span>
                </div>
                <div className="flex justify-between items-center">
                    <span className="flex items-center gap-2 opacity-90"><Users size={16}/> Thành viên:</span>
                    <span className="font-bold text-lg">{soLuongThanhVien}</span>
                </div>
           </div>
        </div>
      </div>

      <div className="lg:col-span-3 space-y-4">
        
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col md:flex-row gap-4 justify-between items-center">
            <form onSubmit={handleSearch} className="relative w-full md:w-96">
                <input 
                    type="text"
                    placeholder="Tìm kiếm bài viết..."
                    className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
                <button type="submit" className="absolute left-3 top-2.5 text-gray-400 hover:text-blue-600">
                    <Search size={18} />
                </button>
            </form>

            <div className="flex gap-2 text-sm w-full md:w-auto justify-end">
                <button onClick={() => handleSortChange('moi_nhat')} className={`px-4 py-2 rounded-lg flex items-center gap-2 transition ${filter.sort === 'moi_nhat' ? 'bg-blue-100 text-blue-700 font-bold' : 'bg-gray-100 hover:bg-gray-200'}`}>
                    <Clock size={16}/> Mới nhất
                </button>
                <button onClick={() => handleSortChange('xu_huong')} className={`px-4 py-2 rounded-lg flex items-center gap-2 transition ${filter.sort === 'xu_huong' ? 'bg-orange-100 text-orange-700 font-bold' : 'bg-gray-100 hover:bg-gray-200'}`}>
                    <TrendingUp size={16}/> Xu hướng
                </button>
                {(filter.keyword || filter.chuyenMucId) && (
                    <button onClick={handleResetFilter} className="px-3 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100" title="Xóa bộ lọc">
                        <RefreshCw size={16}/>
                    </button>
                )}
            </div>
        </div>
        
        <div className="flex items-center justify-between">
             <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                {filter.sort === 'xu_huong' ? <><TrendingUp className="text-orange-500"/> Chủ đề đang Hot</> : 
                 filter.chuyenMucId ? <><Hash className="text-blue-500"/> Kết quả lọc chuyên mục</> :
                 filter.keyword ? <><Search className="text-purple-500"/> Kết quả tìm kiếm</> :
                 <><Clock className="text-green-500"/> Bài viết mới nhất</>}
            </h2>
        </div>

        {loading ? (
             <div className="py-20 text-center text-gray-500">
                 <div className="animate-spin w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full mx-auto mb-2"></div>
                 Đang tải dữ liệu...
             </div>
        ) : dsBaiViet.length === 0 ? (
            <div className="bg-white p-12 rounded-xl text-center text-gray-500 border border-dashed border-gray-300">
                <Search size={48} className="mx-auto text-gray-300 mb-4"/>
                <p>Không tìm thấy bài viết nào phù hợp.</p>
                <button onClick={handleResetFilter} className="text-blue-600 mt-2 hover:underline">Xóa bộ lọc</button>
            </div>
        ) : (
            <div className="space-y-4">
                {dsBaiViet.map(bv => (
                    <div key={bv.id} className={`bg-white p-5 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition group ${bv.ghim ? 'border-l-4 border-l-red-500 bg-red-50/10' : ''}`}>
                         <div className="flex gap-4">
                           
                            <Link to={`/profile/${bv.tacGia?.id}`} className="flex-shrink-0">
                                <img 
                                    src={getImageUrl(bv.tacGia?.anhDaiDien) || 'https://via.placeholder.com/48'} 
                                    alt="Avatar" 
                                    className="w-12 h-12 rounded-full border border-gray-200 object-cover hover:border-blue-500 transition"
                                    onError={(e) => e.target.src = 'https://via.placeholder.com/48'}
                                />
                            </Link>
                            
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-1 flex-wrap">
                                    {bv.ghim && <span className="bg-red-100 text-red-600 text-[10px] px-2 py-0.5 rounded font-bold flex items-center gap-1 uppercase"><Pin size={10}/> Ghim</span>}
                                    {bv.khoa && <span className="bg-gray-200 text-gray-600 text-[10px] px-2 py-0.5 rounded font-bold flex items-center gap-1 uppercase"><Lock size={10}/> Khóa</span>}
                                    {bv.prefix && <span className="bg-blue-100 text-blue-700 text-[10px] px-2 py-0.5 rounded font-bold">{bv.prefix}</span>}
                                    <Link to={`/thread/${bv.id}`} className="font-bold text-lg text-gray-800 hover:text-blue-600 line-clamp-1 transition">
                                        {bv.tieuDe}
                                    </Link>
                                </div>
                                <div className="text-sm text-gray-500 line-clamp-2 mb-3 markdown-preview">
                                    <ReactMarkdown 
                            children={bv.noiDung} 
                            allowedElements={['p', 'strong', 'em', 'text']} 
                            unwrapDisallowed={true} 
                        />
                                </div>
                                <div className="flex items-center justify-between text-xs text-gray-500 border-t pt-3 mt-2">
                                    <div className="flex items-center gap-3">
                                       
                                        <Link to={`/profile/${bv.tacGia?.id}`} className="font-semibold text-gray-700 hover:text-blue-600 hover:underline">
                                            {bv.tacGia?.tenDangNhap}
                                        </Link>
                                        <span className="flex items-center gap-1"><Calendar size={12}/> {new Date(bv.createdAt).toLocaleDateString('vi-VN')}</span>
                                        <span className="bg-gray-100 px-2 py-0.5 rounded text-gray-600">
                                            {bv.chuyenMuc?.tenChuyenMuc || "Chung"}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <span className="flex items-center gap-1"><Eye size={14}/> {bv.luotXem}</span>
                                        <span className="flex items-center gap-1"><MessageCircle size={14}/> {bv.dsBinhLuan?.length || 0}</span>
                                    </div>
                                </div>
                            </div>
                         </div>
                    </div>
                ))}
            </div>
        )}

     
        {pagination.totalPages > 1 && (
            <div className="flex justify-center items-center gap-2 mt-8">
                <button 
                    onClick={() => handlePageChange(filter.page - 1)}
                    disabled={filter.page === 1}
                    className="p-2 border rounded-lg bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    <ChevronLeft size={20}/>
                </button>
                
                <span className="text-sm font-medium text-gray-600">
                    Trang {pagination.page} / {pagination.totalPages}
                </span>

                <button 
                    onClick={() => handlePageChange(filter.page + 1)}
                    disabled={filter.page === pagination.totalPages}
                    className="p-2 border rounded-lg bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    <ChevronRight size={20}/>
                </button>
            </div>
        )}

      </div>
    </div>
  );
};

export default HomePage;