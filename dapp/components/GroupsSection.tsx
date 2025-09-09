'use client'

import { RefreshCcw, Plus } from 'lucide-react'
import GroupsGrid from '@/app/dashboard/components/GroupsGrid'
import { useRouter } from 'next/navigation'

interface GroupsSectionProps {
  groupsData: any[]
  refetchUserGroups: () => void
  isFetchingUserGroups: boolean
  isLoadingUserGroups: boolean
  isLoading: boolean
  error: string | null
}

export default function GroupsSection({
  groupsData,
  refetchUserGroups,
  isFetchingUserGroups,
  isLoadingUserGroups,
  isLoading,
  error,
}: GroupsSectionProps) {

  const router = useRouter();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold text-black">My Groups</h2>

        {/* Action Buttons */}
        <div className="flex items-center space-x-3">
          <button
            className="bg-white border border-black/20 text-black hover:text-black px-4 py-2 rounded-xl font-medium transition-all duration-200 hover:scale-105 flex items-center justify-center space-x-2 text-sm"
            onClick={() => refetchUserGroups()}
          >
            <RefreshCcw className="w-4 h-4" />
            <span>Refresh Groups</span>
          </button>
          <button
            className="bg-primary hover:bg-primary/90 text-white px-4 py-2 rounded-xl font-medium transition-all duration-200 hover:scale-105 flex items-center justify-center space-x-2 text-sm"
            onClick={
              () => router.push("/mobile-app/create-group")
             }
          >
            <Plus className="w-4 h-4" />
            <span>Create Group</span>
          </button>
        </div>
      </div>

      <GroupsGrid
        groups={groupsData}
        isLoading={isLoading || isFetchingUserGroups || isLoadingUserGroups}
        error={error}
      />
    </div>
  )
}
