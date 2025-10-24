
import React from 'react';

export const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, ...props }, ref) => {
    const baseStyles = 'flex min-h-[80px] w-full rounded-xl border-2 border-zinc-300 bg-white py-2.5 px-4 text-base placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-primary/80 focus:border-primary/80 transition-colors disabled:cursor-not-allowed disabled:opacity-50';
    const classes = `${baseStyles} ${className}`;
    return <textarea className={classes} ref={ref} {...props} />;
  }
);
Textarea.displayName = 'Textarea';