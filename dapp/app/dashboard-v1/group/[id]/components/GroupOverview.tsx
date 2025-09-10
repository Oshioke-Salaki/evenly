function GroupOverview({ totalExpenses }: { totalExpenses: string }) {
  return (
    <div className="mb-8">
      <div className="bg-black rounded-3xl p-8 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-black via-gray-900 to-black"></div>
        <div className="relative z-10">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-2">Group Overview</h1>
              <p className="text-gray-300 text-lg">
                Track expenses and settle debts easily
              </p>
            </div>
            <div className="text-right">
              <div className="text-4xl font-bold">${totalExpenses}</div>
              <div className="text-gray-400">Total Group Spending</div>
            </div>
          </div>
        </div>
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-blue-500/10 rounded-full"></div>
        <div className="absolute -bottom-5 -left-5 w-32 h-32 bg-blue-500/5 rounded-full"></div>
      </div>
    </div>
  );
}

export default GroupOverview;
