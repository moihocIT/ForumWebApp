import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import threadApi from '../api/threadApi';
import categoryApi from '../api/categoryApi';
import { toast } from 'react-toastify';
import { Image, X } from 'lucide-react';

import MdEditor from 'react-markdown-editor-lite';
import 'react-markdown-editor-lite/lib/index.css';
import MarkdownIt from 'markdown-it';

const mdParser = new MarkdownIt();

const CreateThread = () => {
  const [chuyenMuc, setChuyenMuc] = useState([]);
  const [tieuDe, setTieuDe] = useState('');
  
  const [noiDung, setNoiDung] = useState('');
  
  const [chuyenMucId, setChuyenMucId] = useState('');
  const [prefix, setPrefix] = useState('');
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [previewUrls, setPreviewUrls] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const loadCat = async () => {
      const res = await categoryApi.layCayChuyenMuc();
      setChuyenMuc(res);
    };
    loadCat();
  }, []);

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length + selectedFiles.length > 10) {
      toast.error("Chỉ được đăng tối đa 10 ảnh!");
      return;
    }
    const newPreviewUrls = files.map(file => URL.createObjectURL(file));
    setSelectedFiles(prev => [...prev, ...files]);
    setPreviewUrls(prev => [...prev, ...newPreviewUrls]);
  };

  const removeImage = (index) => {
    const newFiles = [...selectedFiles];
    newFiles.splice(index, 1);
    const newUrls = [...previewUrls];
    URL.revokeObjectURL(newUrls[index]);
    newUrls.splice(index, 1);
    setSelectedFiles(newFiles);
    setPreviewUrls(newUrls);
  };

  function handleEditorChange({ text }) {
    setNoiDung(text); 
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (noiDung.trim().length === 0 && !selectedFiles.length) {
        return toast.error("Vui lòng nhập nội dung bài viết");
    }

    const formData = new FormData();
    formData.append('tieuDe', tieuDe);
    formData.append('noiDung', noiDung); 
    formData.append('chuyenMucId', chuyenMucId);
    if (prefix) formData.append('prefix', prefix);

    selectedFiles.forEach(file => {
      formData.append('images', file);
    });

    try {
      await threadApi.taoBaiViet(formData);
      toast.success("Đăng bài thành công!");
      navigate('/');
    } catch (error) {
      toast.error(error.response?.data?.loi || "Lỗi tạo bài");
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="bg-white p-6 rounded-xl shadow-sm border">
        <h2 className="text-xl font-bold mb-4">Tạo chủ đề mới</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          
         
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold mb-1">Chuyên mục</label>
              <select className="w-full border p-2 rounded outline-none focus:ring-2 focus:ring-blue-500" onChange={e => setChuyenMucId(e.target.value)} required value={chuyenMucId}>
                <option value="">-- Chọn chuyên mục --</option>
                {chuyenMuc.map(cha => (<optgroup key={cha.id} label={cha.tenChuyenMuc}>{cha.children?.map(con => (<option key={con.id} value={con.id}>{con.tenChuyenMuc}</option>))}</optgroup>))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-bold mb-1">Prefix</label>
              <select className="w-full border p-2 rounded outline-none focus:ring-2 focus:ring-blue-500" onChange={e => setPrefix(e.target.value)}>
                <option value="">Không có</option><option value="[Hỏi đáp]">Hỏi đáp</option><option value="[Chia sẻ]">Chia sẻ</option><option value="[Thảo luận]">Thảo luận</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold mb-1">Tiêu đề</label>
            <input className="w-full border p-2 rounded outline-none focus:ring-2 focus:ring-blue-500 font-medium" placeholder="Nhập tiêu đề..." onChange={e => setTieuDe(e.target.value)} required />
          </div>

         
          <div>
            <label className="block text-sm font-bold mb-1">Nội dung (Markdown)</label>
            <MdEditor 
                style={{ height: '400px' }} 
                renderHTML={text => mdParser.render(text)} 
                onChange={handleEditorChange} 
                placeholder="Viết nội dung ở đây... Dùng dấu ``` để viết code"
            />
          </div>

       
          <div>
            <label className="block text-sm font-bold mb-2">Hình ảnh đính kèm</label>
            <div className="flex flex-wrap gap-4 mb-3">
              {previewUrls.map((url, index) => (
                <div key={index} className="relative w-24 h-24 border rounded overflow-hidden group shadow-sm">
                  <img src={url} alt="preview" className="w-full h-full object-cover" />
                  <button type="button" onClick={() => removeImage(index)} className="absolute top-0 right-0 bg-red-500 text-white p-1 opacity-0 group-hover:opacity-100 transition"><X size={14} /></button>
                </div>
              ))}
              <label className="w-24 h-24 border-2 border-dashed border-gray-300 rounded flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50 text-gray-500 hover:text-blue-600 transition">
                <Image size={24} /><span className="text-xs mt-1">Thêm ảnh</span>
                <input type="file" multiple accept="image/*" className="hidden" onChange={handleFileChange} />
              </label>
            </div>
            <p className="text-xs text-gray-400">Tối đa 10 ảnh.</p>
          </div>

          <button className="bg-blue-600 text-white px-6 py-2.5 rounded-lg font-bold hover:bg-blue-700 w-full md:w-auto shadow-md transition transform hover:-translate-y-0.5">
            Đăng bài
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreateThread;