'use client';

import { Plus } from 'lucide-react';

interface FABCreateGroupProps {
  onClick: () => void;
}

export default function FABCreateGroup({ onClick }: FABCreateGroupProps) {
  return (
    <button
      onClick={onClick}
      className="fixed bottom-6 right-6 w-16 h-16 bg-gradient-to-br from-primary to-accent rounded-2xl shadow-2xl hover:shadow-primary/25 transition-all duration-200 hover:scale-110 z-50 group"
      aria-label="Create new group"
    >
      <div className="flex items-center justify-center w-full h-full">
        <Plus className="w-7 h-7 text-white group-hover:rotate-90 transition-transform duration-200" />
      </div>
      
      {/* Pulse animation */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary to-accent rounded-2xl animate-pulse-red opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
    </button>
  );
}
