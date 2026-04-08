import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import chatApi from '../api/chatApi';
import { MessageCircle, X, Send, Minimize2, ChevronLeft } from 'lucide-react';

const ChatWidget = ({ targetUser, onCloseTarget }) => {
    const { nguoiDung } = useAuth();
    const socket = useSocket();
    
    const [isOpen, setIsOpen] = useState(false);
    const [activeChat, setActiveChat] = useState(null);
    const [conversations, setConversations] = useState([]);
    const [messages, setMessages] = useState([]);
    const [inputMsg, setInputMsg] = useState('');
    const messagesEndRef = useRef(null);

   
    const getImageUrl = (path) => {
        if (!path) return 'https://via.placeholder.com/40';
        if (path.startsWith('http')) return path;
        return `http://localhost:5000${path}`;
    };

   
    useEffect(() => {
        if (targetUser && nguoiDung && String(targetUser.id) !== String(nguoiDung.id)) {
            setIsOpen(true);
            setActiveChat(targetUser);
            
            setConversations(prev => {
                const exists = prev.find(c => String(c.user.id) === String(targetUser.id));
                if (exists) return prev;
                return [{ user: targetUser, lastMessage: 'Bắt đầu trò chuyện', time: new Date(), unread: false }, ...prev];
            });
        }
    }, [targetUser, nguoiDung]);

  
    useEffect(() => {
        if (isOpen && nguoiDung) {
            chatApi.layDanhSachHoiThoai().then(res => setConversations(res || []));
        }
    }, [isOpen, nguoiDung]);

    useEffect(() => {
        if (activeChat) {
            setMessages([]); 
            chatApi.layLichSuChat(activeChat.id).then(res => {
                setMessages(res || []);
                scrollToBottom();
            });
        }
    }, [activeChat]);

   
    useEffect(() => {
        if (!socket) return;

        const handleReceiveMessage = (newMsg) => {
          
            const currentPartnerId = activeChat ? String(activeChat.id) : null;
            const msgSenderId = String(newMsg.nguoiGuiId);

           
            if (currentPartnerId === msgSenderId) {
                setMessages(prev => [...prev, newMsg]);
                scrollToBottom();
            }
            
           
            updateConversationList(newMsg);
        };

        const handleSentMessage = (newMsg) => {
             const currentPartnerId = activeChat ? String(activeChat.id) : null;
             const msgReceiverId = String(newMsg.nguoiNhanId);

            
             if (currentPartnerId === msgReceiverId) {
                setMessages(prev => [...prev, newMsg]);
                scrollToBottom();
            }
            updateConversationList(newMsg);
        };

        socket.on('nhan_tin_nhan', handleReceiveMessage);
        socket.on('tin_nhan_da_gui', handleSentMessage);

        return () => {
            socket.off('nhan_tin_nhan', handleReceiveMessage);
            socket.off('tin_nhan_da_gui', handleSentMessage);
        };
    }, [socket, activeChat, nguoiDung]); 

    const updateConversationList = (msg) => {
      
        const isMe = String(msg.nguoiGuiId) === String(nguoiDung.id);
        const partnerId = isMe ? msg.nguoiNhanId : msg.nguoiGuiId;

        setConversations(prev => {
            const index = prev.findIndex(c => String(c.user.id) === String(partnerId));
            
            let partnerUser = isMe ? activeChat : msg.nguoiGui;
           
            if (!partnerUser && index !== -1) partnerUser = prev[index].user;

            if (!partnerUser) return prev; 

            const newItem = {
                user: partnerUser,
                lastMessage: msg.noiDung,
                time: msg.createdAt,
              
                unread: !isMe && (!activeChat || String(activeChat.id) !== String(partnerId))
            };

            const newList = [...prev];
            if (index !== -1) newList.splice(index, 1); 
            return [newItem, ...newList]; 
        });
    };

    const scrollToBottom = () => {
        setTimeout(() => {
            messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
        }, 100);
    };

    const handleSend = (e) => {
        e.preventDefault();
        if (!inputMsg.trim() || !activeChat) return;

        const data = {
            nguoiNhanId: activeChat.id,
            noiDung: inputMsg,
            nguoiGuiInfo: { 
                id: nguoiDung.id, 
                tenDangNhap: nguoiDung.tenDangNhap, 
                anhDaiDien: nguoiDung.anhDaiDien 
            }
        };

        socket.emit('gui_tin_nhan', data);
        setInputMsg('');
    };

    if (!nguoiDung) return null;

    return (
        <div className="fixed bottom-4 right-4 z-[9999] flex flex-col items-end font-sans">
           
            {!isOpen && (
                <button 
                    onClick={() => setIsOpen(true)}
                    className="w-14 h-14 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 text-white rounded-full shadow-xl flex items-center justify-center transition-all hover:scale-105 active:scale-95"
                >
                    <MessageCircle size={28} />
                   
                </button>
            )}

          
            {isOpen && (
                <div className="bg-white w-[90vw] md:w-[700px] h-[500px] md:h-[600px] rounded-2xl shadow-2xl border border-gray-200 flex flex-col overflow-hidden animate-fade-in-up">
                    
                  
                    <div className="bg-white border-b p-3 flex justify-between items-center shadow-sm z-10">
                        <div className="flex items-center gap-3">
                          
                            {activeChat && (
                                <button onClick={() => setActiveChat(null)} className="md:hidden text-gray-500 hover:bg-gray-100 p-1 rounded-full">
                                    <ChevronLeft size={24}/>
                                </button>
                            )}
                            
                            <h3 className="font-bold text-gray-800 flex items-center gap-2 text-lg">
                                {activeChat ? (
                                    <>
                                        <div className="relative">
                                            <img src={getImageUrl(activeChat.anhDaiDien)} className="w-8 h-8 rounded-full object-cover border border-gray-200" alt=""/>
                                            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 border-2 border-white rounded-full"></span>
                                        </div>
                                        <span className="truncate max-w-[150px]">{activeChat.tenDangNhap}</span>
                                    </>
                                ) : (
                                    <><MessageCircle size={24} className="text-blue-600"/> Tin nhắn</>
                                )}
                            </h3>
                        </div>
                        <div className="flex gap-1">
                            <button 
                                onClick={() => {setIsOpen(false); onCloseTarget && onCloseTarget();}}
                                className="p-2 hover:bg-gray-100 rounded-full text-gray-500 transition"
                            >
                                <Minimize2 size={20}/>
                            </button>
                        </div>
                    </div>

                 
                    <div className="flex flex-1 overflow-hidden relative">
                        
                       
                        <div className={`
                            absolute inset-0 z-10 bg-white md:static md:w-[35%] border-r border-gray-100 overflow-y-auto transition-transform duration-300
                            ${activeChat ? '-translate-x-full md:translate-x-0' : 'translate-x-0'}
                        `}>
                            {conversations.length === 0 ? (
                                <div className="p-4 text-center text-gray-400 text-sm mt-10">Chưa có cuộc trò chuyện nào</div>
                            ) : (
                                conversations.map((c, idx) => (
                                    <div 
                                        key={idx} 
                                        onClick={() => setActiveChat(c.user)}
                                        className={`p-3 border-b border-gray-50 cursor-pointer hover:bg-gray-50 flex gap-3 items-center transition ${activeChat?.id === c.user.id ? 'bg-blue-50 border-l-4 border-l-blue-600' : ''}`}
                                    >
                                        <div className="relative flex-shrink-0"> {/* [FIX UI] flex-shrink-0 để ảnh không bị méo */}
                                            <img src={getImageUrl(c.user?.anhDaiDien)} className="w-12 h-12 rounded-full object-cover border border-gray-200" alt="avt"/>
                                            {c.unread && <span className="absolute top-0 right-0 w-3.5 h-3.5 bg-red-500 rounded-full border-2 border-white"></span>}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className={`text-sm truncate ${c.unread ? 'font-bold text-gray-900' : 'font-medium text-gray-700'}`}>
                                                {c.user?.tenDangNhap}
                                            </div>
                                            <div className={`text-xs truncate ${c.unread ? 'font-bold text-blue-600' : 'text-gray-500'}`}>
                                                {c.lastMessage}
                                            </div>
                                            <div className="text-[10px] text-gray-400 mt-0.5 text-right">
                                                {new Date(c.time).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>

                      
                        <div className={`
                            absolute inset-0 z-20 bg-gray-50 flex flex-col md:static md:w-[65%] transition-transform duration-300
                            ${activeChat ? 'translate-x-0' : 'translate-x-full md:translate-x-0'}
                        `}>
                            {activeChat ? (
                                <>
                                   
                                    <div className="flex-1 overflow-y-auto p-4 space-y-4">
                                        {messages.map((msg, idx) => {
                                            const isMe = String(msg.nguoiGuiId) === String(nguoiDung.id); // [FIX] So sánh String
                                            return (
                                                <div key={idx} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                                                    <div className={`
                                                        max-w-[75%] p-3 rounded-2xl text-sm shadow-sm break-words leading-relaxed
                                                        ${isMe 
                                                            ? 'bg-blue-600 text-white rounded-br-none' 
                                                            : 'bg-white border border-gray-200 text-gray-800 rounded-bl-none'}
                                                    `}>
                                                        {msg.noiDung}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                        <div ref={messagesEndRef} />
                                    </div>

                                  
                                    <form onSubmit={handleSend} className="p-3 bg-white border-t flex gap-2 items-center">
                                        <input 
                                            className="flex-1 bg-gray-100 text-gray-800 border-transparent focus:bg-white border focus:border-blue-500 rounded-full px-4 py-2.5 text-sm outline-none transition placeholder-gray-500"
                                            placeholder="Nhập tin nhắn..."
                                            value={inputMsg}
                                            onChange={e => setInputMsg(e.target.value)}
                                        />
                                        <button 
                                            type="submit" 
                                            disabled={!inputMsg.trim()}
                                            className="bg-blue-600 text-white p-2.5 rounded-full hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed shadow-md flex-shrink-0"
                                        >
                                            <Send size={18} />
                                        </button>
                                    </form>
                                </>
                            ) : (
                                <div className="hidden md:flex flex-1 items-center justify-center text-gray-400 flex-col bg-gray-50/50">
                                    <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                                        <MessageCircle size={40} className="text-gray-300"/>
                                    </div>
                                    <p className="font-medium">Chọn một người để bắt đầu trò chuyện</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ChatWidget;