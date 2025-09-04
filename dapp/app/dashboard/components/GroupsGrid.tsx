"use client";

import GroupCard from "./GroupCard";
import LoadingSkeleton from "./LoadingSkeleton";
import ErrorCard from "./ErrorCard";
import EmptyState from "./EmptyState";

interface GroupsGridProps {
  groups: any[];
  isLoading: boolean;
  error: string | null;
}

export default function GroupsGrid({
  groups,
  isLoading,
  error,
}: GroupsGridProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: 6 }).map((_, index) => (
          <LoadingSkeleton key={index} />
        ))}
      </div>
    );
  }

  if (error) {
    return <ErrorCard message={error} />;
  }

  if (groups.length === 0) {
    return <EmptyState />;
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {groups.map((group, i) => (
        <GroupCard key={i} group={group} />
      ))}
    </div>
  );
}
