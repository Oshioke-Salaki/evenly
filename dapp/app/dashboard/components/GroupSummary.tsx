import React from "react";

function GroupSummary({ group }: { group: any }) {
  return (
    <div className="mb-8">
      <div className="financial-card p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-black mb-2">
              Group Summary
            </h2>
            <p className="text-black/60">
              Total group expenses and your balance
            </p>
          </div>
          <div className="text-right">
            <p className="text-3xl font-bold text-black">
              ${group.totalOwed.toLocaleString()}
            </p>
            <p className="text-sm text-black/60">Total expenses</p>
          </div>
        </div>

        <div className="mt-6 pt-6 border-t border-black/20">
          <div className="flex items-center justify-between">
            <span className="text-lg font-semibold text-black">
              Your Balance
            </span>
            <span
              className={`text-xl font-bold ${
                group.yourBalance < 0 ? "text-red-500" : "text-black"
              }`}
            >
              {group.yourBalance < 0 ? "-" : ""}$
              {Math.abs(group.yourBalance).toLocaleString()}
            </span>
          </div>
          <p className="text-sm text-black/60 mt-1">
            {group.yourBalance < 0
              ? "You owe this amount"
              : "You are owed this amount"}
          </p>
        </div>
      </div>
    </div>
  );
}

export default GroupSummary;
