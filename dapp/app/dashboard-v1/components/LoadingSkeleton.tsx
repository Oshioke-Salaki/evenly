"use client";

export default function LoadingSkeleton() {
  return (
    <div className="group-card financial-card p-6 animate-pulse">
      {/* Header skeleton */}
      <div className="flex items-center space-x-4 mb-6">
        <div className="w-12 h-12 bg-[#c4c4c4] rounded-2xl"></div>
        <div className="space-y-2">
          <div className="h-5 bg-black/20 rounded w-32"></div>
          <div className="h-4 bg-black/20 rounded w-20"></div>
        </div>
      </div>

      {/* Balance status skeleton */}
      <div className="bg-white border border-black/20 rounded-xl p-4 mb-6">
        <div className="flex justify-between items-center">
          <div className="space-y-2">
            <div className="h-4 bg-black/20 rounded w-24"></div>
            <div className="h-3 bg-black/20 rounded w-16"></div>
          </div>
          <div className="space-y-2">
            <div className="h-4 bg-black/20 rounded w-20"></div>
            <div className="h-3 bg-black/20 rounded w-12"></div>
          </div>
        </div>
      </div>

      {/* Stats skeleton */}
      <div className="space-y-3 mb-6">
        <div className="flex justify-between">
          <div className="h-4 bg-black/20 rounded w-20"></div>
          <div className="h-4 bg-black/20 rounded w-16"></div>
        </div>
        <div className="flex justify-between">
          <div className="h-4 bg-black/20 rounded w-16"></div>
          <div className="h-4 bg-black/20 rounded w-12"></div>
        </div>
      </div>

      {/* Button skeleton */}
      <div className="h-12 bg-black/20 rounded-xl"></div>
    </div>
  );
}
