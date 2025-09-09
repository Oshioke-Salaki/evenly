import { useState } from 'react'

export interface TransactionHistoryData {
  amount: number
  name: string
  paidBy: string
  date?: string
  type: 'ADD_BILL' | 'SETTLE_BILL'
  groupId: string
  userAddress: string
}

export interface TransactionHistory {
  id: string
  amount: number
  name: string
  paidBy: string
  date: string
  type: 'ADD_BILL' | 'SETTLE_BILL'
  groupId: string
  userAddress: string
}

export function useTransactionHistory() {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const addTransactionHistory = async (data: TransactionHistoryData): Promise<TransactionHistory | null> => {
    setIsLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/transactions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to add transaction')
      }

      const transaction = await response.json()
      return transaction
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to add transaction'
      setError(errorMessage)
      console.error('Error adding transaction:', err)
      return null
    } finally {
      setIsLoading(false)
    }
  }

  return {
    addTransactionHistory,
    isLoading,
    error,
  }
}
