
import React, { useState } from 'react';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Textarea } from './ui/Textarea';
import { Checkbox } from './ui/Checkbox';
import { Card, CardContent, CardHeader, CardTitle } from './ui/Card';
import { sendMessage } from '../services/api';

interface MessageFormProps {
  onMessageSent: () => void;
}

const MessageForm: React.FC<MessageFormProps> = ({ onMessageSent }) => {
  const [sender, setSender] = useState('');
  const [message, setMessage] = useState('');
  const [isPublic, setIsPublic] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) {
      setError('Message cannot be empty.');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      await sendMessage({
        sender: sender.trim() || 'Anonymous',
        message: message.trim(),
        is_public: isPublic,
      });
      setSender('');
      setMessage('');
      setIsPublic(true);
      onMessageSent();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send message.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="shadow-2xl rounded-3xl">
      <CardHeader>
        <CardTitle className="text-2xl font-bold tracking-tight">Send a Message</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label htmlFor="sender" className="font-semibold text-zinc-700">Name (optional)</label>
            <Input
              id="sender"
              value={sender}
              onChange={(e) => setSender(e.target.value)}
              placeholder="Your name or leave blank for anonymous"
              disabled={isLoading}
            />
          </div>
          <div className="space-y-2">
            <label htmlFor="message" className="font-semibold text-zinc-700">Message</label>
            <Textarea
              id="message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Type your message here..."
              required
              rows={4}
              disabled={isLoading}
            />
          </div>
          <div className="flex items-center">
             <label htmlFor="is_public" className="flex items-center space-x-3 cursor-pointer group">
                <Checkbox
                  id="is_public"
                  checked={isPublic}
                  onCheckedChange={(checked) => setIsPublic(Boolean(checked))}
                  disabled={isLoading}
                />
                <span className="font-medium text-zinc-700 group-hover:text-primary transition-colors">
                  Make this message public
                </span>
            </label>
          </div>
          {error && <p className="text-red-500 text-sm font-medium">{error}</p>}
          <Button type="submit" disabled={isLoading} className="w-full !py-3 !text-lg !font-bold">
            {isLoading ? (
              <div className="flex items-center justify-center">
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-3"></div>
                Sending...
              </div>
            ) : (
              'Send Message'
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};

export default MessageForm;