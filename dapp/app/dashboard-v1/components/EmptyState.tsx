'use client';

import { Users, Plus } from 'lucide-react';

interface EmptyStateProps {
  onCreateGroup?: () => void;
}

export default function EmptyState({ onCreateGroup }: EmptyStateProps) {
  return (
    <div className="bg-background border border-accent/15 rounded-2xl p-12 text-center">
      <div className="w-20 h-20 bg-gradient-to-br from-primary/20 to-accent/20 rounded-full flex items-center justify-center mx-auto mb-6">
        <Users className="w-10 h-10 text-primary" />
      </div>
      
      <h3 className="text-2xl font-alt text-white mb-3">
        No groups yet
      </h3>
      
      <p className="text-accent/70 mb-8 max-w-md mx-auto">
        Start by creating your first group to split expenses with friends, family, or roommates.
      </p>
      
      {onCreateGroup && (
        <button
          onClick={onCreateGroup}
          className="inline-flex items-center space-x-2 bg-primary text-background px-6 py-3 rounded-xl font-medium hover:bg-primary/90 transition-all duration-200 hover:scale-105"
        >
          <Plus className="w-4 h-4" />
          <span>Create Your First Group</span>
        </button>
      )}
      
      {/* Fun tip */}
      <div className="mt-8 p-4 bg-accent/5 border border-accent/10 rounded-xl">
        <p className="text-sm text-accent/70">
          💡 <strong>Pro tip:</strong> Groups make it easy to track shared expenses like dinners, trips, or household bills!
        </p>
      </div>
    </div>
  );
}
