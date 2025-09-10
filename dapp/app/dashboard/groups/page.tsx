import { AppHeader } from "../components/navigation/AppHeader";
import { GroupsList } from "../components/sections/GroupsList";

export default function MobileAppGroups() {
  return (
    <div className="min-h-screen bg-gray-50 pb-20 lg:pb-0">
      {/* Header */}
      <AppHeader title="My Groups" />

      {/* Main Content */}
      <main className="pt-4 lg:max-w-5xl mx-auto">
        <GroupsList all={true} showCreate={true} />
      </main>
    </div>
  );
}
