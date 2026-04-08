import React from 'react';
import { Shield, FileText, Users } from 'lucide-react';

const PolicyLayout = ({ title, icon: Icon, children }) => (
  <div className="container mx-auto px-4 py-10 max-w-4xl">
    <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-200">
      <div className="flex items-center gap-3 mb-6 border-b pb-4">
        <div className="p-3 bg-blue-100 text-blue-600 rounded-full">
          <Icon size={32} />
        </div>
        <h1 className="text-3xl font-bold text-gray-800">{title}</h1>
      </div>
      <div className="prose prose-blue max-w-none text-gray-700 leading-relaxed space-y-4">
        {children}
      </div>
    </div>
  </div>
);

export const TermsPage = () => {
  return (
    <PolicyLayout title="Điều khoản sử dụng" icon={FileText}>
      <h3 className="text-xl font-bold text-gray-900">1. Giới thiệu</h3>
      <p>Chào mừng bạn đến với DATN_FORUM. Khi truy cập và sử dụng diễn đàn này, bạn đồng ý tuân thủ các điều khoản dưới đây. Nếu không đồng ý, vui lòng ngừng sử dụng dịch vụ.</p>
      
      <h3 className="text-xl font-bold text-gray-900">2. Tài khoản người dùng</h3>
      <p>Bạn chịu trách nhiệm bảo mật thông tin tài khoản và mật khẩu. Mọi hoạt động diễn ra dưới tài khoản của bạn là trách nhiệm của bạn.</p>
      
      <h3 className="text-xl font-bold text-gray-900">3. Quyền sở hữu trí tuệ</h3>
      <p>Nội dung do người dùng đăng tải thuộc quyền sở hữu của họ, nhưng diễn đàn có quyền sử dụng, hiển thị và phân phối nội dung đó trong phạm vi dịch vụ.</p>
    </PolicyLayout>
  );
};

export const PrivacyPage = () => {
  return (
    <PolicyLayout title="Chính sách bảo mật" icon={Shield}>
      <h3 className="text-xl font-bold text-gray-900">1. Thu thập thông tin</h3>
      <p>Chúng tôi thu thập thông tin cá nhân cơ bản như tên, email khi bạn đăng ký tài khoản. Chúng tôi cam kết không bán thông tin của bạn cho bên thứ ba.</p>
      
      <h3 className="text-xl font-bold text-gray-900">2. Sử dụng Cookie</h3>
      <p>Website sử dụng Cookie để lưu trữ trạng thái đăng nhập và cải thiện trải nghiệm người dùng.</p>
      
      <h3 className="text-xl font-bold text-gray-900">3. Bảo mật dữ liệu</h3>
      <p>Chúng tôi áp dụng các biện pháp kỹ thuật để bảo vệ dữ liệu của bạn khỏi truy cập trái phép, tuy nhiên không có hệ thống nào an toàn tuyệt đối 100%.</p>
    </PolicyLayout>
  );
};

export const GuidelinesPage = () => {
  return (
    <PolicyLayout title="Quy tắc cộng đồng" icon={Users}>
      <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-4">
        <p className="font-bold text-yellow-800">Mục tiêu: Xây dựng môi trường thảo luận văn minh, hữu ích và tôn trọng lẫn nhau.</p>
      </div>

      <h3 className="text-xl font-bold text-gray-900">1. Không Spam</h3>
      <p>Vui lòng không đăng tải nội dung trùng lặp, quảng cáo không liên quan hoặc các liên kết độc hại.</p>
      
      <h3 className="text-xl font-bold text-gray-900">2. Tôn trọng người khác</h3>
      <p>Không sử dụng ngôn từ thù địch, xúc phạm, phân biệt chủng tộc hoặc quấy rối thành viên khác.</p>
      
      <h3 className="text-xl font-bold text-gray-900">3. Nội dung cấm</h3>
      <ul className="list-disc pl-5">
        <li>Nội dung khiêu dâm, bạo lực.</li>
        <li>Thông tin sai lệch, tin giả.</li>
        <li>Vi phạm bản quyền phần mềm, sách báo.</li>
      </ul>
    </PolicyLayout>
  );
};