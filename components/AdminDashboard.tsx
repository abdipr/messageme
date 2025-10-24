import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useAuth } from '../hooks/useAuth';
import { getStats, getAllMessages, updateMessage } from '../services/api';
import type { Message } from '../types';
import { Button } from './ui/Button';
import { Textarea } from './ui/Textarea';
import { Input } from './ui/Input';
import SettingsForm from './SettingsForm';
import Spinner from './ui/Spinner';
import { Link } from 'react-router-dom';

type FilterType = 'all' | 'public' | 'private' | 'unread';
type ReplyFilterType = 'all' | 'replied' | 'unreplied';

const AdminDashboard: React.FC = () => {
  const { logout } = useAuth();
  const [stats, setStats] = useState({ total: 0, public: 0, unread: 0 });
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<FilterType>('all');
  const [replyFilter, setReplyFilter] = useState<ReplyFilterType>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState('');

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [statsData, messagesData] = await Promise.all([getStats(), getAllMessages()]);
      
      const sortedMessages = messagesData.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
      
      const unreadMessages = sortedMessages.filter(m => !m.is_read);
      if (unreadMessages.length > 0) {
        const updatePromises = unreadMessages.map(m => updateMessage(m.id, { is_read: true }));
        Promise.all(updatePromises).catch(err => {
          console.error("Failed to mark some messages as read:", err);
        });

        const allMessagesRead = sortedMessages.map(m => ({...m, is_read: true}));
        setMessages(allMessagesRead);
        setStats({ ...statsData, unread: 0 });
      } else {
        setMessages(sortedMessages);
        setStats(statsData);
      }

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleReplySubmit = useCallback(async (id: string) => {
    try {
      await updateMessage(id, { reply: replyContent });
      setMessages(messages.map(m => m.id === id ? { ...m, reply: replyContent } : m));
      setReplyingTo(null);
      setReplyContent('');
    } catch (error) {
      console.error("Failed to submit reply", error);
    }
  }, [replyContent, messages]);

  const filteredMessages = useMemo(() => {
    let intermediateMessages = messages.filter(m => {
      if (filter === 'public') return m.is_public;
      if (filter === 'private') return !m.is_public;
      if (filter === 'unread') return !m.is_read;
      return true; // 'all'
    });

    if (replyFilter === 'replied') {
        intermediateMessages = intermediateMessages.filter(m => !!m.reply);
    } else if (replyFilter === 'unreplied') {
        intermediateMessages = intermediateMessages.filter(m => !m.reply);
    }

    if (!searchQuery.trim()) {
        return intermediateMessages;
    }

    const lowerCaseQuery = searchQuery.toLowerCase().trim();

    return intermediateMessages.filter(m => 
        m.sender.toLowerCase().includes(lowerCaseQuery) ||
        m.message.toLowerCase().includes(lowerCaseQuery) ||
        (m.reply && m.reply.toLowerCase().includes(lowerCaseQuery))
    );
  }, [messages, filter, replyFilter, searchQuery]);


  if (loading) return <div className="p-8 flex justify-center items-center min-h-screen"><Spinner size="lg" /></div>;
  if (error) return <div className="p-8 text-red-500 font-semibold">{error}</div>;

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto">
      <header className="flex flex-col md:flex-row justify-between items-center mb-10 gap-4">
        <h1 className="text-4xl font-extrabold text-zinc-900 tracking-tight">Admin Dashboard</h1>
        <div className="flex items-center gap-4">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-xl font-bold tracking-wide transition-all duration-300 ease-in-out focus:outline-none focus:ring-2 focus:ring-primary/80 focus:ring-offset-2 transform hover:scale-[1.03] active:scale-[0.98] bg-primary text-white hover:bg-primary/90 shadow-lg shadow-primary/30 h-11 px-5 text-base"
          >
            View Site
          </Link>
          <Button onClick={logout} variant="outline">Logout</Button>
        </div>
      </header>

      {/* Stats */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <div className="bg-white p-6 rounded-3xl shadow-xl">
          <h3 className="text-zinc-500 font-semibold">Total Messages</h3>
          <p className="text-4xl font-bold text-primary mt-1">{stats.total}</p>
        </div>
        <div className="bg-white p-6 rounded-3xl shadow-xl">
          <h3 className="text-zinc-500 font-semibold">Public Messages</h3>
          <p className="text-4xl font-bold text-primary mt-1">{stats.public}</p>
        </div>
        <div className="bg-white p-6 rounded-3xl shadow-xl">
          <h3 className="text-zinc-500 font-semibold">Unread Messages</h3>
          <p className="text-4xl font-bold text-primary mt-1">{stats.unread}</p>
        </div>
      </section>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Messages List */}
        <section className="lg:col-span-2">
            <h2 className="text-3xl font-bold mb-6 tracking-tight">Messages</h2>
            <div className="space-y-4 mb-6">
              <div className="flex space-x-2 bg-zinc-200/70 p-1.5 rounded-full">
                  {(['all', 'unread', 'public', 'private'] as FilterType[]).map(f => (
                       <button
                          key={f}
                          onClick={() => setFilter(f)}
                          className={`capitalize w-full rounded-full transition-all duration-300 ease-in-out py-2.5 px-4 text-base font-semibold
                            ${filter === f 
                              ? 'bg-white text-primary shadow-md' 
                              : 'text-zinc-600 hover:bg-white/50'
                            }`
                          }
                        >
                         {f}
                       </button>
                  ))}
              </div>
              <div className="flex space-x-2 bg-zinc-200/70 p-1.5 rounded-full">
                  {(['all', 'replied', 'unreplied'] as ReplyFilterType[]).map(f => (
                        <button
                          key={f}
                          onClick={() => setReplyFilter(f)}
                          className={`capitalize w-full rounded-full transition-all duration-300 ease-in-out py-2.5 px-4 text-base font-semibold
                            ${replyFilter === f 
                              ? 'bg-white text-primary shadow-md' 
                              : 'text-zinc-600 hover:bg-white/50'
                            }`
                          }
                        >
                        {f}
                        </button>
                  ))}
              </div>
            </div>
             <div className="relative mb-6">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="absolute top-1/2 left-5 h-5 w-5 -translate-y-1/2 text-zinc-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
              <Input
                type="text"
                placeholder="Search by sender or message content..."
                className="pl-14 w-full !h-14 rounded-full"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="bg-white rounded-3xl shadow-xl overflow-hidden">
              <ul className="divide-y divide-zinc-200">
                {filteredMessages.length > 0 ? filteredMessages.map(msg => (
                  <li key={msg.id} className="p-6 transition-colors duration-300">
                    <div className="flex justify-between items-start gap-4">
                      <div>
                        <p className="font-bold text-lg">{msg.sender} 
                          <span className={`ml-2 text-xs font-semibold px-2 py-1 rounded-full ${msg.is_public ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>{msg.is_public ? 'Public' : 'Private'}</span>
                        </p>
                        <p className="text-zinc-700 my-2">{msg.message}</p>
                        {msg.reply && <p className="text-sm italic text-primary/90 mt-3 bg-primary/10 p-3 rounded-lg">Replied: {msg.reply}</p>}
                      </div>
                      <span className="text-xs text-zinc-400 flex-shrink-0">{new Date(msg.timestamp).toLocaleDateString()}</span>
                    </div>
                    <div className="flex flex-wrap gap-2 mt-4">
                      {msg.is_public && (
                          <Button size="sm" variant="outline" onClick={() => { setReplyingTo(msg.id === replyingTo ? null : msg.id); setReplyContent(msg.reply || ''); }}>
                              {replyingTo === msg.id ? 'Cancel' : (msg.reply ? 'Edit Reply' : 'Reply')}
                          </Button>
                      )}
                    </div>
                    {replyingTo === msg.id && (
                        <div className="mt-4 space-y-2">
                            <Textarea value={replyContent} onChange={(e) => setReplyContent(e.target.value)} placeholder="Your reply..." />
                            <Button size="sm" onClick={() => handleReplySubmit(msg.id)}>Save Reply</Button>
                        </div>
                    )}
                  </li>
                )) : (
                  <li className="p-10 text-center text-zinc-500">No messages found.</li>
                )}
              </ul>
            </div>
        </section>

        {/* Settings */}
        <section>
          <h2 className="text-3xl font-bold mb-6 tracking-tight">Page Customization</h2>
          <div className="bg-white p-8 rounded-3xl shadow-xl">
              <SettingsForm onSettingsSaved={fetchData} />
          </div>
        </section>
      </div>
    </div>
  );
};

export default AdminDashboard;