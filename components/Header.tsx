
import React from 'react';
import { useSettings } from '../hooks/useSettings';

const Header: React.FC = () => {
  const { settings, loading } = useSettings();

  if (loading) {
    return (
      <header className="text-center py-10 md:py-12 animate-pulse">
        <div className="mx-auto bg-zinc-200 rounded-full w-28 h-28 md:w-36 md:h-36 mb-6"></div>
        <div className="h-10 bg-zinc-200 rounded-lg w-1/2 mx-auto mb-4"></div>
        <div className="h-5 bg-zinc-200 rounded-lg w-2/3 mx-auto"></div>
      </header>
    );
  }
  
  return (
    <header className="text-center py-10 md:py-12">
      <img
        src={settings.profile_picture || 'https://picsum.photos/128'}
        alt="Profile"
        className="w-28 h-28 md:w-36 md:h-36 rounded-full mx-auto mb-6 object-cover ring-8 ring-white/60 shadow-2xl"
      />
      <h1 className="text-4xl md:text-5xl font-extrabold text-zinc-900 tracking-tight">{settings.profile_name || 'Your Name'}</h1>
      <p className="text-zinc-500 mt-4 text-lg max-w-xl mx-auto">{settings.profile_bio || 'Write a short bio here. You can change this in the admin dashboard.'}</p>
    </header>
  );
};

export default Header;