'use client';

import { AlertCircle, RefreshCw } from 'lucide-react';

interface ErrorCardProps {
  message: string;
  onRetry?: () => void;
}

export default function ErrorCard({ message, onRetry }: ErrorCardProps) {
  return (
    <div className="bg-background border border-accent/15 rounded-2xl p-8 text-center">
      <div className="w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-4">
        <AlertCircle className="w-8 h-8 text-accent" />
      </div>
      
      <h3 className="text-lg font-semibold text-white mb-2 font-alt">
        Oops! Something went wrong
      </h3>
      
      <p className="text-accent/70 mb-6 max-w-md mx-auto">
        {message}
      </p>
      
      {onRetry && (
        <button
          onClick={onRetry}
          className="inline-flex items-center space-x-2 bg-primary text-background px-6 py-3 rounded-xl font-medium hover:bg-primary/90 transition-all duration-200 hover:scale-105"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Try Again</span>
        </button>
      )}
    </div>
  );
}
