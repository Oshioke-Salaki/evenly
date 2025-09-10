"use client";

import { Skeleton } from "@/components/ui/skeleton";

export default function GroupDetailsSkeleton() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-gray-50 to-gray-100">
      {/* Header Skeleton */}
      <div className="bg-white border-b border-gray-200">
        <div className="container mx-auto px-4 py-4 max-w-7xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Skeleton className="w-8 h-8 rounded-lg" />
              <div>
                <Skeleton className="w-32 h-6 mb-2" />
                <Skeleton className="w-24 h-4" />
              </div>
            </div>
            <div className="flex space-x-2">
              <Skeleton className="w-20 h-8 rounded-lg" />
              <Skeleton className="w-20 h-8 rounded-lg" />
            </div>
          </div>
        </div>
      </div>

      <main className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Hero Section Skeleton */}
        <div className="mb-8">
          <div className="bg-black rounded-3xl p-8 text-white relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-black via-gray-900 to-black"></div>
            <div className="relative z-10">
              <div className="flex items-center justify-between">
                <div className="space-y-3">
                  <Skeleton className="w-48 h-8 bg-gray-700" />
                  <Skeleton className="w-64 h-5 bg-gray-600" />
                </div>
                <div className="text-right space-y-2">
                  <Skeleton className="w-32 h-10 bg-gray-700" />
                  <Skeleton className="w-28 h-4 bg-gray-600" />
                </div>
              </div>
            </div>
            <div className="absolute -top-10 -right-10 w-40 h-40 bg-blue-500/10 rounded-full"></div>
            <div className="absolute -bottom-5 -left-5 w-32 h-32 bg-blue-500/5 rounded-full"></div>
          </div>
        </div>

        {/* Quick Stats Skeleton */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="bg-white rounded-2xl p-4 border border-gray-200 shadow-sm">
              <div className="flex items-center space-x-3">
                <Skeleton className="w-10 h-10 rounded-xl" />
                <div className="space-y-2">
                  <Skeleton className="w-16 h-4" />
                  <Skeleton className="w-20 h-5" />
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Bills Section Skeleton - Takes 2 columns */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <Skeleton className="w-32 h-6" />
                <div className="flex space-x-2">
                  <Skeleton className="w-20 h-8 rounded-lg" />
                  <Skeleton className="w-20 h-8 rounded-lg" />
                </div>
              </div>

              <div className="space-y-4">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center space-x-3">
                        <Skeleton className="w-10 h-10 rounded-xl" />
                        <div className="space-y-2">
                          <Skeleton className="w-32 h-5" />
                          <div className="flex items-center space-x-2">
                            <Skeleton className="w-3 h-3 rounded-full" />
                            <Skeleton className="w-12 h-3" />
                            <Skeleton className="w-1 h-3" />
                            <Skeleton className="w-16 h-4 rounded-full" />
                          </div>
                        </div>
                      </div>
                      <div className="text-right space-y-2">
                        <Skeleton className="w-20 h-6" />
                        <div className="flex items-center space-x-1">
                          <Skeleton className="w-4 h-4 rounded-full" />
                          <Skeleton className="w-16 h-4" />
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      {Array.from({ length: 2 }).map((_, debtIndex) => (
                        <div key={debtIndex} className="flex items-center justify-between py-2 px-3 bg-white rounded-lg border border-gray-200">
                          <div className="flex items-center space-x-2">
                            <Skeleton className="w-20 h-4" />
                            <Skeleton className="w-8 h-3" />
                          </div>
                          <div className="flex items-center space-x-2">
                            <Skeleton className="w-16 h-4" />
                            <Skeleton className="w-3 h-3 rounded-full" />
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="mt-3 pt-3 border-t border-gray-200">
                      <div className="flex items-center justify-between">
                        <Skeleton className="w-24 h-6 rounded-lg" />
                        <Skeleton className="w-8 h-6 rounded-lg" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Members Section Skeleton - Takes 1 column */}
          <div>
            <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <Skeleton className="w-32 h-6" />
                <Skeleton className="w-24 h-8 rounded-lg" />
              </div>

              <div className="space-y-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-200">
                    <div className="flex items-center space-x-4">
                      <div className="relative">
                        <Skeleton className="w-12 h-12 rounded-full" />
                        <Skeleton className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full" />
                      </div>
                      <div className="space-y-2">
                        <Skeleton className="w-20 h-4" />
                        <Skeleton className="w-12 h-3" />
                      </div>
                    </div>
                    <div className="text-right space-y-1">
                      <Skeleton className="w-16 h-4" />
                      <Skeleton className="w-12 h-3" />
                    </div>
                  </div>
                ))}
              </div>

              <Skeleton className="w-full h-10 rounded-lg mt-4" />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
