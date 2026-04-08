import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import threadApi from '../api/threadApi';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { toast } from 'react-toastify';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { 
    MessageSquare, Send, Lock, Trash2, Heart, Share2, CornerDownRight, 
    Quote, User, Calendar, ThumbsUp, X, Facebook, Twitter, Linkedin, Link as LinkIcon, 
    Home, ChevronRight , ChevronLeft, BookOpen
} from 'lucide-react';
import { Bookmark as BookmarkIcon } from 'lucide-react';

const getImageUrl = (path) => {
      if (!path) return null;
      if (path.startsWith('http')) return path;

      let cleanPath = path.replace(/\\/g, '/');

  
      if (cleanPath.includes('uploads/')) {
          cleanPath = cleanPath.substring(cleanPath.indexOf('uploads/'));
      }

      
      if (cleanPath.startsWith('/')) {
          cleanPath = cleanPath.substring(1);
      }

      return `http://localhost:5000/${cleanPath}`; 
  };


const RelatedThreads = ({ threads }) => {
    const navigate = useNavigate();
    const [page, setPage] = useState(0);
    const itemsPerPage = 3;
    useEffect(() => {
        setPage(0);
    }, [threads]);

    if (!threads || threads.length === 0) return null;

    const totalPages = Math.ceil(threads.length / itemsPerPage);
    
    const displayedThreads = threads.slice(
        page * itemsPerPage, 
        (page + 1) * itemsPerPage
    );

    const handleNext = () => {
        if (page < totalPages - 1) setPage(page + 1);
    };

    const handlePrev = () => {
        if (page > 0) setPage(page - 1);
    };

    return (
        <div className="mt-8 bg-white p-6 rounded-xl shadow-md border border-gray-200">
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                    <BookOpen size={20} className="text-blue-600"/> Các bài viết liên quan
                </h3>
                
                <div className="flex gap-2">
                    <button 
                        onClick={handlePrev} 
                        disabled={page === 0}
                        className="p-1.5 rounded-full border border-gray-300 hover:bg-blue-50 disabled:opacity-30 disabled:cursor-not-allowed transition"
                    >
                        <ChevronLeft size={18}/>
                    </button>
                    <button 
                        onClick={handleNext} 
                        disabled={page === totalPages - 1}
                        className="p-1.5 rounded-full border border-gray-300 hover:bg-blue-50 disabled:opacity-30 disabled:cursor-not-allowed transition"
                    >
                        <ChevronRight size={18}/>
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {displayedThreads.map(item => (
                    <div 
                        key={item.id} 
                        onClick={() => {
                            window.scrollTo({ top: 0, behavior: 'smooth' }); // Cuộn lên đầu
                            navigate(`/thread/${item.id}`);
                        }}
                        className="border border-gray-100 rounded-lg p-3 hover:shadow-lg hover:border-blue-200 transition cursor-pointer flex flex-col h-full bg-gray-50"
                    >
                        <div className="flex items-center gap-2 mb-2">
                            <div onClick={(e) => e.stopPropagation()}>
                                <Link to={`/profile/${item.tacGia?.id}`}>
                                    <img 
                                        src={getImageUrl(item.tacGia?.anhDaiDien) || 'https://via.placeholder.com/32'} 
                                        className="w-6 h-6 rounded-full object-cover hover:border-blue-500 border border-transparent transition" 
                                        alt="ava" 
                                    />
                                </Link>
                            </div>
                            <Link 
                                to={`/profile/${item.tacGia?.id}`} 
                                className="text-xs text-gray-500 truncate hover:text-blue-600 hover:underline"
                                onClick={(e) => e.stopPropagation()}
                            >
                                {item.tacGia?.tenDangNhap}
                            </Link>
                        </div>
                        <h4 className="font-bold text-gray-800 text-sm line-clamp-2 mb-auto" title={item.tieuDe}>
                            {item.tieuDe}
                        </h4>
                        <div className="mt-3 flex items-center justify-between text-[10px] text-gray-400">
                            <span>{new Date(item.createdAt).toLocaleDateString()}</span>
                            <span className="flex items-center gap-1"><MessageSquare size={10}/> {item.dsBinhLuan?.length || 0}</span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};


const ThreadDetail = () => {
  const { id } = useParams();
  const { nguoiDung } = useAuth();
  const socket = useSocket();
  const navigate = useNavigate();
  
  const [baiViet, setBaiViet] = useState(null);
  const [relatedThreads, setRelatedThreads] = useState([]);
  const [error, setError] = useState(null);
  
 
  const [hienFormBinhLuan, setHienFormBinhLuan] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [noiDungTrichDan, setNoiDungTrichDan] = useState('');
  const formRef = useRef(null);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const commentSectionRef = useRef(null);
  const [currentPage, setCurrentPage] = useState(1);
  const commentsPerPage = 5;

  useEffect(() => {
    const loadData = async () => {
      try {
      
        const detail = await threadApi.layChiTiet(id);
        setBaiViet(detail);

        const resRelated = await threadApi.layDanhSach({
            chuyenMucId: detail.chuyenMucId,
            limit: 5 
        });
        const related = resRelated.data
            .filter(t => t.id !== detail.id)
            .slice(0, 3);
        setRelatedThreads(related);

      } catch (err) {
        console.error("Lỗi tải dữ liệu:", err);
        setError("Không thể tải nội dung bài viết");
        toast.error("Lỗi tải trang");
      }
    };
    loadData();
  }, [id]);

  const handleLikePost = async () => {
    if (!nguoiDung) return toast.info("Vui lòng đăng nhập để thích bài viết");
    if (baiViet.khoa) {
        return toast.warning("Bài viết đã bị khóa, không thể thực hiện hành động này!");
    }
    try {
      const res = await threadApi.thichBaiViet(id);
      setBaiViet(prev => {
        const isLiked = res.liked;
        const currentLikes = prev.dsLike || [];
        let newLikes;
        if (isLiked) {
           newLikes = [...currentLikes, { nguoiDungId: nguoiDung.id }];
        } else {
           newLikes = currentLikes.filter(l => l.nguoiDungId !== nguoiDung.id);
        }
        return { ...prev, dsLike: newLikes };
      });
    } catch (error) {
      toast.error(error.response?.data?.loi || "Lỗi tương tác");
    }
  };

  const handleOpenShare = () => {
    if (baiViet.khoa) {
        return toast.warning("Bài viết đã bị khóa, không thể chia sẻ!");
    }
    setShowShareModal(true);
  };

  const handleBookmark = async () => {
    if (!nguoiDung) return toast.info("Vui lòng đăng nhập để lưu bài");
    try {
        const res = await threadApi.toggleBookmark(id);
        setIsBookmarked(res.bookmarked);
        toast.success(res.thongDiep);
    } catch (e) {
        toast.error("Lỗi lưu bài viết");
    }
};

  const handleShareAction = (platform) => {
    const url = window.location.href;
    const title = baiViet?.tieuDe || 'Bài viết từ Diễn đàn';
    let shareUrl = '';

    switch (platform) {
        case 'facebook':
            shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
            break;
        case 'twitter':
            shareUrl = `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`;
            break;
        case 'linkedin':
            shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;
            break;
        case 'copy':
            navigator.clipboard.writeText(url);
            toast.success("Đã sao chép liên kết vào bộ nhớ tạm!");
            setShowShareModal(false);
            return;
        default:
            return;
    }

    if (shareUrl) {
     
        const width = 600;
        const height = 400;
        const left = (window.innerWidth - width) / 2;
        const top = (window.innerHeight - height) / 2;
        window.open(shareUrl, '_blank', `width=${width},height=${height},left=${left},top=${top}`);
        setShowShareModal(false);
    }
  };

  const handleReplyPost = () => {
    if (!nguoiDung) return toast.info("Vui lòng đăng nhập để bình luận");

    if (baiViet.khoa) {
        return toast.warning("Bài viết đã bị khóa, không thể bình luận!");
    }
    
    setHienFormBinhLuan(true);
    setNoiDungTrichDan(`@${baiViet.tacGia?.tenDangNhap} `);
    
    setTimeout(() => {
        formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 100);
  };



  const handleAddComment = (newComment) => {
    setBaiViet(prev => ({
      ...prev,
      dsBinhLuan: [...prev.dsBinhLuan, newComment]
    }));
    setHienFormBinhLuan(false);
    toast.success("Đã đăng bình luận!");
    if (!newComment.parentId) {
        const totalComments = (baiViet.dsBinhLuan?.filter(c => !c.parentId).length || 0) + 1;
        setCurrentPage(Math.ceil(totalComments / commentsPerPage));
    }
  };

 

  if (error) return (
    <div className="container mx-auto px-4 py-20 text-center">
      <div className="bg-red-50 text-red-600 p-6 rounded-xl inline-block border border-red-200">
        <h3 className="font-bold text-lg mb-2">Đã xảy ra lỗi tải trang</h3>
        <p>{error}</p>
        <button onClick={() => navigate('/')} className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700">
          Quay về trang chủ
        </button>
      </div>
    </div>
  );

  if (!baiViet) return (
    <div className="flex justify-center items-center min-h-[50vh]">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
    </div>
  );

  const userLikedPost = baiViet.dsLike?.some(l => l.nguoiDungId === nguoiDung?.id);
  const rootComments = baiViet.dsBinhLuan?.filter(c => !c.parentId) || [];
  
  const indexOfLastComment = currentPage * commentsPerPage;
  const indexOfFirstComment = indexOfLastComment - commentsPerPage;
  const currentComments = rootComments.slice(indexOfFirstComment, indexOfLastComment);
  const totalPages = Math.ceil(rootComments.length / commentsPerPage);

  const paginate = (pageNumber) => {
      setCurrentPage(pageNumber);
      commentSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  console.log("Thông tin chủ thớt:", baiViet.tacGia);

  return (
    <div className="bg-gray-100 min-h-screen pb-20 relative">
     
      {showShareModal && (
        <div className="fixed inset-0 bg-black/50 z-[60] flex items-center justify-center p-4 animate-fade-in">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm p-6 relative transform transition-all scale-100">
                <button 
                    onClick={() => setShowShareModal(false)}
                    className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition"
                >
                    <X size={20}/>
                </button>
                
                <h3 className="text-xl font-bold text-gray-800 mb-6 text-center">Chia sẻ bài viết</h3>
                
                <div className="grid grid-cols-4 gap-4">
                  
                    <button onClick={() => handleShareAction('facebook')} className="flex flex-col items-center gap-2 group">
                        <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-all shadow-sm">
                            <Facebook size={24} />
                        </div>
                        <span className="text-xs font-medium text-gray-600">Facebook</span>
                    </button>

                  
                    <button onClick={() => handleShareAction('twitter')} className="flex flex-col items-center gap-2 group">
                        <div className="w-12 h-12 bg-sky-100 text-sky-500 rounded-full flex items-center justify-center group-hover:bg-sky-500 group-hover:text-white transition-all shadow-sm">
                            <Twitter size={24} />
                        </div>
                        <span className="text-xs font-medium text-gray-600">Twitter</span>
                    </button>

                   
                    <button onClick={() => handleShareAction('linkedin')} className="flex flex-col items-center gap-2 group">
                        <div className="w-12 h-12 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center group-hover:bg-indigo-600 group-hover:text-white transition-all shadow-sm">
                            <Linkedin size={24} />
                        </div>
                        <span className="text-xs font-medium text-gray-600">LinkedIn</span>
                    </button>

                 
                    <button onClick={() => handleShareAction('copy')} className="flex flex-col items-center gap-2 group">
                        <div className="w-12 h-12 bg-gray-100 text-gray-600 rounded-full flex items-center justify-center group-hover:bg-gray-600 group-hover:text-white transition-all shadow-sm">
                            <LinkIcon size={24} />
                        </div>
                        <span className="text-xs font-medium text-gray-600">Sao chép</span>
                    </button>
                </div>

                <div className="mt-6 p-3 bg-gray-50 rounded-lg border border-gray-200 flex items-center gap-2 text-sm text-gray-500 truncate">
                    <LinkIcon size={14} className="shrink-0"/>
                    <span className="truncate">{window.location.href}</span>
                </div>
            </div>
        </div>
      )}

      <div className="container mx-auto px-4 py-6 max-w-6xl">
        
      
        <div className="mb-6">
           
            <div className="flex items-center gap-2 text-sm text-gray-500 mb-3 font-medium flex-wrap">
                <Link to="/" className="flex items-center gap-1 hover:text-blue-600 transition-colors">
                    <Home size={14} /> Trang chủ
                </Link>
                
               
                {baiViet.chuyenMuc?.parent && (
                    <>
                        <ChevronRight size={14} className="text-gray-400" />
                        <Link to="/" className="hover:text-blue-600 transition-colors">
                            {baiViet.chuyenMuc.parent.tenChuyenMuc}
                        </Link>
                    </>
                )}

              
                {baiViet.chuyenMuc && (
                    <>
                        <ChevronRight size={14} className="text-gray-400" />
                        <Link to="/" className="hover:text-blue-600 transition-colors font-semibold text-gray-700">
                            {baiViet.chuyenMuc.tenChuyenMuc}
                        </Link>
                    </>
                )}
            </div>

            <h1 className="text-3xl font-extrabold text-gray-900 leading-tight">
                {baiViet.prefix && <span className="bg-blue-600 text-white px-2 py-0.5 rounded mr-2 text-xl align-middle shadow-sm">{baiViet.prefix}</span>}
                {baiViet.tieuDe}
            </h1>
        </div>

       
        <div className="bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden mb-6">
            <div className="flex items-center gap-4 p-4 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
                <Link to={`/profile/${baiViet.tacGia?.id}`}>
                    <img 
                        src={getImageUrl(baiViet.tacGia?.anhDaiDien) || 'https://via.placeholder.com/150'} 
                        className="w-12 h-12 rounded-full border-2 border-white shadow-sm object-cover hover:opacity-90 transition"
                        alt="avatar" 
                    />
                </Link>
                <div className="flex-1">
                    <div className="flex items-center gap-2">
                        <Link to={`/profile/${baiViet.tacGia?.id}`} className="font-bold text-gray-900 text-lg hover:text-blue-600 hover:underline">
                            {baiViet.tacGia?.tenDangNhap}
                        </Link>
                        <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs font-bold rounded-full uppercase">
                            Chủ thớt
                        </span>
                    </div>
                    <div className="text-xs text-gray-500 flex items-center gap-3 mt-0.5">
                        <span className="flex items-center gap-1"><Calendar size={12}/> {new Date(baiViet.createdAt).toLocaleString()}</span>
                        <span>•</span>
                        <span>Lượt xem: {baiViet.luotXem}</span>
                    </div>
                </div>
                <div className="text-gray-400">#{id}</div>
            </div>

            <div className="p-8 text-gray-800 text-lg leading-8 min-h-[250px]">
                <ReactMarkdown
        children={baiViet.noiDung}
        components={{
            code({node, inline, className, children, ...props}) {
                const match = /language-(\w+)/.exec(className || '')
                return !inline && match ? (
                    <SyntaxHighlighter
                        {...props}
                        children={String(children).replace(/\n$/, '')}
                        style={vscDarkPlus}
                        language={match[1]}
                        PreTag="div"
                    />
                ) : (
                    <code {...props} className={className}>
                        {children}
                    </code>
                )
            }
        }}
    />
                {baiViet.dsAnh && baiViet.dsAnh.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                    {baiViet.dsAnh.map((anh) => (
                    <div key={anh.id} className="rounded-lg overflow-hidden border border-gray-200 shadow-sm cursor-pointer hover:shadow-md transition">
                            <img 
                                    src={`${getImageUrl(anh.url)}?t=${anh.id}`} 
                                    alt="Attached" 
                                    className="w-full h-full object-cover"
                                    onClick={() => window.open(getImageUrl(anh.url), '_blank')} 
                                />
                    </div>
                        ))}
                </div>
                )}
            </div>

            <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex justify-between items-center">
                <div className="flex gap-3">
                    <button 
                        onClick={handleLikePost} 
                        className={`flex items-center gap-2 px-4 py-2 rounded-full font-semibold transition ${userLikedPost ? 'bg-red-50 text-red-600 border border-red-100' : 'bg-white border border-gray-300 text-gray-600 hover:bg-gray-100'}`}
                    >
                        <Heart size={18} fill={userLikedPost ? "currentColor" : "none"} /> 
                        {baiViet.dsLike?.length || 0}
                    </button>
                    {/* [SỬA] Nút Share gọi hàm mở popup */}
                    <button onClick={handleOpenShare} className="flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-gray-300 text-gray-600 font-semibold hover:bg-gray-100 transition">
                        <Share2 size={18}/> Chia sẻ
                    </button>
                    <button 
                        onClick={handleBookmark} 
                        className={`flex items-center gap-2 px-4 py-2 rounded-full border border-gray-300 font-semibold transition ${isBookmarked ? 'bg-yellow-100 text-yellow-700 border-yellow-300' : 'bg-white text-gray-600 hover:bg-gray-100'}`}
                            >
                        <BookmarkIcon size={18} fill={isBookmarked ? "currentColor" : "none"} /> 
                            {isBookmarked ? 'Đã lưu' : 'Lưu bài'}
                    </button>
                </div>

                <button 
                    onClick={handleReplyPost}
                    className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-full font-bold shadow-sm hover:bg-blue-700 transition transform hover:-translate-y-0.5"
                >
                    <Quote size={18}/> Trả lời
                </button>
            </div>
        </div>

        {/* COMMENT FORM (HIDDEN) */}
        {hienFormBinhLuan && (
            <div ref={formRef} className="mb-8 animate-fade-in-down">
                <div className="bg-white p-5 rounded-xl shadow-md border-2 border-blue-100 relative">
                    <button 
                        onClick={() => setHienFormBinhLuan(false)}
                        className="absolute top-3 right-3 text-gray-400 hover:text-red-500 transition"
                        title="Đóng"
                    >
                        <X size={20}/>
                    </button>
                    
                    <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
                        <MessageSquare size={18} className="text-blue-600"/> Viết bình luận của bạn
                    </h3>
                    
                    <CommentForm 
                        threadId={id} 
                        onSuccess={handleAddComment} 
                        initialText={noiDungTrichDan}
                        autoFocus={true}
                    />
                </div>
            </div>
        )}

       
        <div className="space-y-4">
            <div className="flex items-center gap-2 mb-4 pb-2 border-b border-gray-200">
                <span className="bg-gray-200 text-gray-700 px-2 py-1 rounded text-xs font-bold">{baiViet.dsBinhLuan?.length}</span>
                <h3 className="font-bold text-gray-700">Bình luận</h3>
            </div>

            {currentComments.length > 0 ? (
                currentComments.map((comment) => (
                    <CommentItem key={comment.id} comment={comment} allComments={baiViet.dsBinhLuan} nguoiDung={nguoiDung} onReplySuccess={handleAddComment} />
                ))
            ) : (
                <div className="text-center py-12 bg-white rounded-xl border border-dashed border-gray-300">
                    <p className="text-gray-500 mb-2">Chưa có bình luận nào.</p>
                    <p className="text-sm text-blue-600 cursor-pointer" onClick={handleReplyPost}>Hãy là người đầu tiên bình luận!</p>
                </div>
            )}

            {rootComments.length > commentsPerPage && (
                <div className="flex justify-center items-center gap-2 mt-8">
                    <button 
                        onClick={() => paginate(currentPage - 1)}
                        disabled={currentPage === 1}
                        className="p-2 border rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <ChevronLeft size={20} />
                    </button>
                    
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(number => (
                        <button
                            key={number}
                            onClick={() => paginate(number)}
                            className={`w-10 h-10 rounded-lg font-bold transition ${
                                currentPage === number 
                                ? 'bg-blue-600 text-white shadow-md' 
                                : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
                            }`}
                        >
                            {number}
                        </button>
                    ))}

                    <button 
                        onClick={() => paginate(currentPage + 1)}
                        disabled={currentPage === totalPages}
                        className="p-2 border rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <ChevronRight size={20} />
                    </button>
                </div>
            )}
        </div>
<RelatedThreads threads={relatedThreads} />
      </div>
    </div>
  );
};

// --- COMPONENT: COMMENT ITEM (XenForo Style) ---
const CommentItem = ({ comment, allComments, nguoiDung, onReplySuccess }) => {
  const [showReply, setShowReply] = useState(false);
  const [liked, setLiked] = useState(comment.dsLike?.some(l => l.nguoiDungId === nguoiDung?.id));
  const [likeCount, setLikeCount] = useState(comment.dsLike?.length || 0);

  const children = allComments.filter(c => c.parentId === comment.id);
  const parentComment = comment.parentId ? allComments.find(c => c.id === comment.parentId) : null;

  const handleLike = async () => {
    if (!nguoiDung) return toast.info("Cần đăng nhập");
    try {
      const res = await threadApi.thichBinhLuan(comment.id);
      setLiked(res.liked);
      setLikeCount(prev => res.liked ? prev + 1 : prev - 1);
    } catch(e) {}
  };

  return (
    <div className="flex flex-col gap-4" id={`comment-${comment.id}`}>
        <div className="flex flex-col md:flex-row border border-gray-300 rounded bg-white shadow-sm">
            <div className="md:w-48 bg-[#f5f5f5] p-4 flex flex-col items-center text-center border-b md:border-b-0 md:border-r border-gray-300 shrink-0">
                <div className="relative mb-3 group">
                    <Link to={`/profile/${comment.nguoiBinhLuan?.id}`} className="block">
                        <img 
                            src={getImageUrl(comment.nguoiBinhLuan?.anhDaiDien) || 'https://via.placeholder.com/100'} 
                            className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-sm transition transform group-hover:scale-105"
                            alt="avatar" 
                        />
                    </Link>
                </div>
                <Link to={`/profile/${comment.nguoiBinhLuan?.id}`} className="font-bold text-blue-900 text-base mb-1 truncate w-full hover:underline block">
                    {comment.nguoiBinhLuan?.tenDangNhap}
                </Link>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${comment.nguoiBinhLuan?.vaiTro === 'admin' ? 'bg-red-100 text-red-700' : comment.nguoiBinhLuan?.vaiTro === 'mod' ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-600'}`}>
                    {comment.nguoiBinhLuan?.vaiTro || 'Member'}
                </span>
            </div>

            <div className="flex-1 flex flex-col min-w-0">
                <div className="text-xs text-gray-500 p-2 px-4 border-b border-gray-200 flex justify-between items-center bg-white">
                    <span>{new Date(comment.createdAt).toLocaleString()}</span>
                    <span className="font-mono">#{comment.id}</span>
                </div>

                <div className="p-4 text-gray-800 text-sm md:text-base leading-relaxed flex-1">
                    {parentComment && (
                        <div className="mb-4 bg-[#f0f7fc] border border-[#cbe0f5] rounded overflow-hidden shadow-sm">
                            <div className="bg-[#e4ebf2] px-3 py-1.5 text-[#e24f4f] font-bold text-xs flex items-center gap-1 border-b border-[#cbe0f5]">
                                <span>{parentComment.nguoiBinhLuan?.tenDangNhap} đã nói:</span>
                                <CornerDownRight size={12}/>
                            </div>
                            <div className="p-3 text-gray-600 italic text-sm">
                                "{parentComment.noiDung}"
                            </div>
                        </div>
                    )}
                    {comment.noiDung}
                </div>

                <div className="p-2 px-4 bg-gray-50 border-t border-gray-200 flex justify-end gap-4 text-xs font-bold text-gray-500">
                    <button onClick={handleLike} className={`flex items-center gap-1 hover:text-blue-600 transition ${liked ? 'text-blue-600' : ''}`}>
                        <ThumbsUp size={14}/> {liked ? 'Đã thích' : 'Thích'} {likeCount > 0 && `(${likeCount})`}
                    </button>
                    <button onClick={() => setShowReply(!showReply)} className="flex items-center gap-1 hover:text-blue-600 transition">
                        <Quote size={14}/> Trả lời
                    </button>
                </div>

                {showReply && (
                    <div className="p-4 bg-gray-100 border-t border-gray-200 animate-fade-in">
                        <CommentForm 
                            threadId={comment.baiVietId} 
                            parentId={comment.id} 
                            initialText={`@${comment.nguoiBinhLuan?.tenDangNhap} `}
                            onSuccess={(data) => { onReplySuccess(data); setShowReply(false); }} 
                            autoFocus
                        />
                    </div>
                )}
            </div>
        </div>

        {children.length > 0 && (
            <div className="flex flex-col gap-4 ml-8 md:ml-16 border-l-2 border-gray-300 pl-4">
                {children.map(child => (
                    <CommentItem 
                        key={child.id} 
                        comment={child} 
                        allComments={allComments} 
                        nguoiDung={nguoiDung}
                        onReplySuccess={onReplySuccess}
                    />
                ))}
            </div>
        )}
    </div>
  );
};

// Component: Form Nhập
const CommentForm = ({ threadId, parentId = null, onSuccess, autoFocus = false, initialText = '' }) => {
  const [text, setText] = useState(initialText); 
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setLoading(true);
    try {
      const res = await threadApi.guiBinhLuan(threadId, text, parentId);
      onSuccess(res.data);
      setText('');
    } catch (e) {
      toast.error("Lỗi gửi bình luận");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="relative group">
      <textarea 
        className="w-full border border-gray-300 rounded p-3 pr-12 text-sm focus:ring-2 focus:ring-blue-100 focus:border-blue-500 outline-none resize-none shadow-sm transition bg-white"
        rows={4}
        placeholder={parentId ? "Viết câu trả lời..." : "Viết bình luận..."}
        value={text}
        onChange={e => setText(e.target.value)}
        autoFocus={autoFocus}
      />
      <div className="absolute bottom-3 right-3">
          <button 
            disabled={loading || !text.trim()}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-1.5 rounded-lg text-sm font-bold shadow-sm hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            {loading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : <><Send size={14}/> Gửi</>}
          </button>
      </div>
    </form>
  );
};

export default ThreadDetail;