import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import React from "react";

function GroupHeader({ group }: { group: any }) {
  const router = useRouter();
  return (
    <div className="bg-white border-b border-black/20 sticky top-0 z-40">
      <div className="container mx-auto px-4 py-4 max-w-7xl">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => router.back()}
            className="p-2 hover:bg-red-50 rounded-lg transition-colors duration-200"
          >
            <ArrowLeft className="w-5 h-5 text-black" />
          </button>

          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-red-50 border border-red-200 rounded-xl flex items-center justify-center text-2xl">
              {group.emoji}
            </div>
            <div>
              <h1 className="text-xl font-bold text-black">{group.name}</h1>
              <p className="text-sm text-black/60">{group.members} members</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default GroupHeader;
