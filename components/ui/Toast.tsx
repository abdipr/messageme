
import React, { useEffect, useState } from 'react';

export interface ToastProps {
  message: string;
  type: 'success' | 'error' | 'info';
  onClose?: () => void;
}

export const Toast: React.FC<ToastProps> = ({ message, type, onClose }) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(true);
    const timer = setTimeout(() => {
      setVisible(false);
      if (onClose) {
        setTimeout(onClose, 300);
      }
    }, 3000);

    return () => clearTimeout(timer);
  }, [message, type, onClose]);

  const bgColor = {
    success: 'bg-green-500',
    error: 'bg-red-500',
    info: 'bg-primary',
  };

  return (
    <div
      className={`fixed bottom-5 right-5 p-4 rounded-xl text-white font-semibold shadow-2xl transition-transform duration-500 ease-in-out transform ${visible ? 'translate-x-0' : 'translate-x-[calc(100%+2rem)]'} ${bgColor[type]}`}
    >
      {message}
    </div>
  );
};