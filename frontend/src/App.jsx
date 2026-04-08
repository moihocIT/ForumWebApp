import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Components
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import { AuthProvider } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';

// Pages
import HomePage from './pages/HomePage';
import ThreadDetail from './pages/ThreadDetail';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage'; 
import ForgotPasswordPage from './pages/ForgotPasswordPage'; 
import ResetPasswordPage from './pages/ResetPasswordPage';
import CreateThread from './pages/CreateThread';
import AdminPage from './pages/AdminPage'; 
import ProfilePage from './pages/ProfilePage';
import { TermsPage, PrivacyPage, GuidelinesPage } from './pages/PolicyPages';
import ReportPage from './pages/ReportPage';
import LeaderboardPage from './pages/LeaderboardPage';
import ChatWidget from './components/ChatWidget';
import { useState } from 'react';

function App() {
  const [chatTarget, setChatTarget] = useState(null);

  const startChat = (user) => {
      setChatTarget(user);
  };
  return (
    <AuthProvider>
      <SocketProvider>
      <div className="flex flex-col min-h-screen bg-gray-50 font-sans text-gray-800">
        <Navbar />
        
        <main className="flex-grow">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} /> {/* [MỚI] */}
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route 
                    path="/profile/:id" 
                    element={<ProfilePage onChatStart={startChat} />} 
                />
          <Route path="/thread/:id" element={<ThreadDetail />} />
          <Route path="/create-thread" element={<CreateThread />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/guidelines" element={<GuidelinesPage />} />
          <Route path="/report" element={<ReportPage />} />
          <Route path="/leaderboard" element={<LeaderboardPage />} />
        </Routes>
      </main>
        <Footer />

        <ToastContainer position="bottom-right" />
      </div>
      <ChatWidget 
                targetUser={chatTarget} 
                onCloseTarget={() => setChatTarget(null)} 
             />
      </SocketProvider>
    </AuthProvider>
  );
}

export default App;
