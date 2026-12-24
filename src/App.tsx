import React, { useState, useEffect } from 'react';
import LanguageSelector from './components/LanguageSelector';
import VoiceSelector from './components/VoiceSelector';
import CallLogs from './components/CallLogs';
import TranscriptViewer from './components/TranscriptViewer';
import Chatbot from './components/Chatbot';
import LoginPage from './components/LoginPage';
import Dashboard from './components/Dashboard';

export default function App() {
  const [user, setUser] = useState<{ id: string; name: string; email: string } | null>(null);

  const handleLogin = (userData: { id: string; name: string; email: string }) => {
    setUser(userData);
  };

  const handleLogout = () => {
    setUser(null);
  };

  if (!user) {
    return <LoginPage onLogin={handleLogin} />;
  }

  return (
    <Dashboard 
      userId={user.id}
      user={user}
      onLogout={handleLogout}
    />
  );
}
