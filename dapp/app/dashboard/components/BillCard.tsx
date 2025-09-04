import React from "react";

function BillCard({ bill }: { bill: any }) {
  return (
    <div key={bill.id} className="financial-card p-6">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold text-black">{bill.name}</h3>
          <p className="text-sm text-black/60">Paid by {bill.paidBy}</p>
        </div>
        <div className="text-right">
          <p className="text-xl font-bold text-black">
            ${bill.totalAmount.toLocaleString()}
          </p>
          <p className="text-sm text-black/60">Total amount</p>
        </div>
      </div>

      <div className="space-y-2">
        <h4 className="text-sm font-medium text-black">Debts:</h4>
        {bill.debts.map((debt: any, index: number) => {
          const isSettled = Math.random() > 0.5; // Mock settlement status
          return (
            <div
              key={index}
              className={`flex items-center justify-between py-2 px-3 rounded-lg border ${
                isSettled
                  ? "bg-green-50 border-green-200"
                  : "bg-gray-50 border-gray-200"
              }`}
            >
              <div className="flex items-center space-x-2">
                <span className="text-sm text-black">{debt.username}</span>
                {isSettled && (
                  <span className="text-xs bg-green-100 text-green-600 px-2 py-1 rounded-full">
                    Settled
                  </span>
                )}
              </div>
              <span
                className={`text-sm font-semibold ${
                  isSettled ? "text-green-600" : "text-black"
                }`}
              >
                ${debt.amount.toLocaleString()}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default BillCard;
