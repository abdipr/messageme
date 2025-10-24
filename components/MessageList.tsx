
import React, { useState, useEffect, useCallback } from 'react';
import { getPublicMessages } from '../services/api';
import type { Message } from '../types';
import MessageCard from './MessageCard';
import { Button } from './ui/Button';
import Spinner from './ui/Spinner';

const MessageList: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchMessages = useCallback(async (pageNum: number) => {
    setIsLoading(true);
    setError(null);
    try {
      const newMessages = await getPublicMessages(pageNum);
      setMessages(prev => pageNum === 1 ? newMessages : [...prev, ...newMessages]);
      if (newMessages.length === 0) {
        setHasMore(false);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch messages');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMessages(1);
  }, [fetchMessages]);

  const loadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    fetchMessages(nextPage);
  };

  if (isLoading && page === 1) {
    return (
      <div className="flex justify-center items-center py-10">
        <Spinner />
      </div>
    );
  }

  if (error) {
    return <p className="text-center text-red-500 py-10">{error}</p>;
  }

  if (messages.length === 0) {
    return <p className="text-center text-slate-500 py-10">No public messages yet. Be the first!</p>;
  }

  return (
    <div className="space-y-4">
      {messages.map(msg => (
        <MessageCard key={msg.id} message={msg} />
      ))}
      {hasMore && (
        <div className="text-center pt-4">
          <Button onClick={loadMore} disabled={isLoading} variant="outline">
            {isLoading ? 'Loading...' : 'Load More'}
          </Button>
        </div>
      )}
    </div>
  );
};

export default MessageList;
