import React from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Github, Youtube, Mail, MapPin, Phone, Heart, MessageSquare, Clock, Flame, Edit } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-white border-t border-gray-200 pt-12 pb-6 mt-10">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
        
          <div>
            <Link to="/" className="flex items-center gap-2 text-xl font-bold text-blue-600 mb-4">
              <MessageSquare size={24} /> DATN_FORUM
            </Link>
            <p className="text-gray-500 text-sm leading-relaxed mb-4">
              Nơi chia sẻ kiến thức, thảo luận về lập trình và công nghệ. Cùng nhau xây dựng cộng đồng IT vững mạnh tại Việt Nam.
            </p>
            <div className="flex gap-4">
              <a href="#" className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 hover:bg-blue-600 hover:text-white transition">
                <Facebook size={18} />
              </a>
              <a href="#" className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-800 hover:bg-gray-800 hover:text-white transition">
                <Github size={18} />
              </a>
              <a href="#" className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center text-red-600 hover:bg-red-600 hover:text-white transition">
                <Youtube size={18} />
              </a>
            </div>
          </div>

        
          <div>
            <h3 className="font-bold text-gray-800 mb-4 text-lg">Khám phá</h3>
            <ul className="space-y-3 text-sm text-gray-600">
              <li>
              
                <Link to="/?filter=new" className="hover:text-blue-600 transition flex items-center gap-2">
                    <Clock size={16} className="text-green-500"/> Bài viết mới nhất
                </Link>
              </li>
              <li>
             
                <Link to="/?filter=trend" className="hover:text-blue-600 transition flex items-center gap-2">
                    <Flame size={16} className="text-orange-500"/> Xu hướng tuần này
                </Link>
              </li>
          
              <li>
                <Link to="/create-thread" className="hover:text-blue-600 transition flex items-center gap-2">
                    <Edit size={16} className="text-blue-500"/> Đăng bài viết
                </Link>
              </li>
            </ul>
          </div>

      
          <div>
            <h3 className="font-bold text-gray-800 mb-4 text-lg">Hỗ trợ</h3>
            <ul className="space-y-2 text-sm text-gray-600">
              <li><Link to="/terms" className="hover:text-blue-600 transition">Điều khoản sử dụng</Link></li>
              <li><Link to="/privacy" className="hover:text-blue-600 transition">Chính sách bảo mật</Link></li>
              <li><Link to="/guidelines" className="hover:text-blue-600 transition">Quy tắc cộng đồng</Link></li>
              <li><Link to="/report" className="hover:text-blue-600 transition">Báo cáo vi phạm</Link></li>
            </ul>
          </div>

        
          <div>
            <h3 className="font-bold text-gray-800 mb-4 text-lg">Liên hệ</h3>
            <ul className="space-y-3 text-sm text-gray-600">
              <li className="flex items-start gap-3">
                <MapPin size={18} className="text-blue-600 shrink-0 mt-0.5" />
                <span>271 Tố Hữu, Hải Châu, Đà Nẵng</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone size={18} className="text-blue-600 shrink-0" />
                <span>0702.664.640</span>
              </li>
              <li className="flex items-center gap-3">
                <Mail size={18} className="text-blue-600 shrink-0" />
                <span>contact@datn-forum.com</span>
              </li>
            </ul>
          </div>
        </div>

      
        <div className="border-t border-gray-100 pt-6 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-gray-500">
          <p>&copy; {new Date().getFullYear()} DATN_FORUM. All rights reserved.</p>
          <p className="flex items-center gap-1">
            Made with <Heart size={14} className="text-red-500 fill-red-500" /> by SinhVien-CDD0405
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;