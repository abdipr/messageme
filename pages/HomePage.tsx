
import React, { useState, useEffect } from 'react';
import Header from '../components/Header';
import MessageForm from '../components/MessageForm';
import MessageList from '../components/MessageList';
import { Link } from 'react-router-dom';
import { Toast, ToastProps } from '../components/ui/Toast';
import { useSettings } from '../hooks/useSettings';
import Spinner from '../components/ui/Spinner';

const HomePage: React.FC = () => {
  const [refreshKey, setRefreshKey] = useState(0);
  const [toast, setToast] = useState<ToastProps | null>(null);
  const { settings, loading } = useSettings();

  const handleMessageSent = () => {
    setToast({ message: 'Message sent successfully!', type: 'success' });
    setTimeout(() => setToast(null), 3000);
    setRefreshKey(prevKey => prevKey + 1);
  };

  useEffect(() => {
    if (settings.color_primary) {
      document.documentElement.style.setProperty('--color-primary', settings.color_primary);
    }
    if (settings.color_secondary) {
      document.documentElement.style.setProperty('--color-secondary', settings.color_secondary);
    }
  }, [settings]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 font-sans text-zinc-800 relative">
       <Link 
          to={`/admin`}
          aria-label="Admin Dashboard"
          className="absolute top-4 right-4 md:top-6 md:right-6 z-10 bg-white/70 backdrop-blur-sm p-3 rounded-2xl shadow-lg hover:bg-white hover:scale-105 transition-all duration-300"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-zinc-700" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
        </Link>
      <div className="container mx-auto max-w-3xl px-4 md:px-8 py-12 md:py-16">
        <Header />
        <main className="mt-8 md:mt-12">
          <MessageForm onMessageSent={handleMessageSent} />
          <div className="mt-16 md:mt-20">
            <h2 className="text-3xl md:text-4xl font-bold text-zinc-800 mb-8 text-center tracking-tight">Public Messages</h2>
            <MessageList key={refreshKey} />
          </div>
        </main>
      </div>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
};

export default HomePage;