
import React from 'react';
import type { Message } from '../types';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from './ui/Card';

interface MessageCardProps {
  message: Message;
}

const MessageCard: React.FC<MessageCardProps> = ({ message }) => {
  const formatTimestamp = (timestamp: string) => {
    try {
      return new Date(timestamp).toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      });
    } catch {
      return timestamp;
    }
  };

  return (
    <Card className="bg-white rounded-3xl shadow-lg transition-all duration-300 hover:shadow-2xl hover:-translate-y-1">
      <CardHeader className="pb-3">
        <div className="flex justify-between items-center">
          <CardTitle className="text-xl font-bold text-primary">
            {message.sender || 'Anonymous'}
          </CardTitle>
          <p className="text-sm text-zinc-400">{formatTimestamp(message.timestamp)}</p>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <p className="text-zinc-700 text-base leading-relaxed whitespace-pre-wrap">{message.message}</p>
      </CardContent>
      {message.reply && (
        <CardFooter className="bg-primary/5 p-6 mt-2 border-t border-primary/10 rounded-b-3xl">
          <div className="w-full">
            <p className="font-bold text-base text-primary/90 mb-2">Admin's Reply:</p>
            <p className="text-base text-zinc-800 whitespace-pre-wrap">{message.reply}</p>
          </div>
        </CardFooter>
      )}
    </Card>
  );
};

export default MessageCard;