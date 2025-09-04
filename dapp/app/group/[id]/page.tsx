'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Users, Plus, UserPlus, Receipt, Upload, FileText, X, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Modal,
  ModalContent,
  ModalDescription,
  ModalFooter,
  ModalHeader,
  ModalTitle,
} from '@/components/ui/modal';

// Mock data for the group
const mockGroup = {
  id: '1',
  name: 'Weekend Trip',
  emoji: '🏖️',
  members: 4,
  totalOwed: 1250.75,
  yourBalance: -125.50,
  isSettled: false,
  friends: [
    { id: '1', username: 'alice_crypto', walletAddress: '0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6', avatar: '👩' },
    { id: '2', username: 'bob_traveler', walletAddress: '0x8f2e4a1b9c7d3e5f6a8b2c4d6e8f0a2b4c6d8e', avatar: '👨' },
    { id: '3', username: 'charlie_explorer', walletAddress: '0x3a5b7c9d1e2f4a6b8c0d2e4f6a8b0c2d4e6f8a', avatar: '🧑' },
  ],
  bills: [
    {
      id: '1',
      name: 'Hotel Booking',
      totalAmount: 800.00,
      paidBy: 'alice_crypto',
      debts: [
        { userId: '2', username: 'bob_traveler', amount: 200.00 },
        { userId: '3', username: 'charlie_explorer', amount: 200.00 },
        { userId: '4', username: 'you', amount: 200.00 },
      ]
    },
    {
      id: '2',
      name: 'Dinner at Restaurant',
      totalAmount: 150.75,
      paidBy: 'bob_traveler',
      debts: [
        { userId: '1', username: 'alice_crypto', amount: 50.25 },
        { userId: '3', username: 'charlie_explorer', amount: 50.25 },
        { userId: '4', username: 'you', amount: 50.25 },
      ]
    },
    {
      id: '3',
      name: 'Gas for Road Trip',
      totalAmount: 300.00,
      paidBy: 'charlie_explorer',
      debts: [
        { userId: '1', username: 'alice_crypto', amount: 100.00 },
        { userId: '2', username: 'bob_traveler', amount: 100.00 },
        { userId: '4', username: 'you', amount: 100.00 },
      ]
    }
  ]
};

export default function GroupDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const [isAddFriendModalOpen, setIsAddFriendModalOpen] = useState(false);
  const [isClearBillsModalOpen, setIsClearBillsModalOpen] = useState(false);
  const [isViewFriendsModalOpen, setIsViewFriendsModalOpen] = useState(false);
  const [isAddBillModalOpen, setIsAddBillModalOpen] = useState(false);
  const [newFriendInput, setNewFriendInput] = useState('');
  const [newBillData, setNewBillData] = useState({
    name: '',
    amount: '',
    paidBy: 'you'
  });
  const [billTab, setBillTab] = useState<'manual' | 'receipt'>('manual');
  const [uploadedReceipt, setUploadedReceipt] = useState<File | null>(null);
  const [extractedData, setExtractedData] = useState<{name: string, amount: string} | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleAddFriend = async () => {
    if (!newFriendInput.trim()) return;
    
    setIsLoading(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    console.log('Adding friend:', newFriendInput);
    setNewFriendInput('');
    setIsAddFriendModalOpen(false);
    setIsLoading(false);
  };

  const handleClearAllBills = async () => {
    setIsLoading(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    console.log('Clearing all outstanding bills');
    setIsClearBillsModalOpen(false);
    setIsLoading(false);
  };

  const handleAddBill = async () => {
    if (!newBillData.name.trim() || !newBillData.amount.trim()) return;
    
    setIsLoading(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    console.log('Adding bill:', newBillData);
    setNewBillData({ name: '', amount: '', paidBy: 'you' });
    setIsAddBillModalOpen(false);
    setIsLoading(false);
  };

  const handleReceiptUpload = async (file: File) => {
    setUploadedReceipt(file);
    setIsLoading(true);
    
    // Simulate receipt processing
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Mock extracted data (in real app, this would come from OCR/AI service)
    const mockExtractedData = {
      name: `Receipt from ${file.name.split('.')[0]}`,
      amount: (Math.random() * 200 + 20).toFixed(2) // Random amount between $20-$220
    };
    
    setExtractedData(mockExtractedData);
    setNewBillData(prev => ({
      ...prev,
      name: mockExtractedData.name,
      amount: mockExtractedData.amount
    }));
    setIsLoading(false);
  };

  const resetBillModal = () => {
    setNewBillData({ name: '', amount: '', paidBy: 'you' });
    setBillTab('manual');
    setUploadedReceipt(null);
    setExtractedData(null);
  };

  const calculateTotalDebt = () => {
    return mockGroup.bills.reduce((total, bill) => {
      const userDebt = bill.debts.find(debt => debt.userId === '4');
      return total + (userDebt ? userDebt.amount : 0);
    }, 0);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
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
                {mockGroup.emoji}
              </div>
              <div>
                <h1 className="text-xl font-bold text-black">{mockGroup.name}</h1>
                <p className="text-sm text-black/60">{mockGroup.members} members</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <main className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Group Summary */}
        <div className="mb-8">
          <div className="financial-card p-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-black mb-2">Group Summary</h2>
                <p className="text-black/60">Total group expenses and your balance</p>
              </div>
              <div className="text-right">
                <p className="text-3xl font-bold text-black">${mockGroup.totalOwed.toLocaleString()}</p>
                <p className="text-sm text-black/60">Total expenses</p>
              </div>
            </div>
            
            <div className="mt-6 pt-6 border-t border-black/20">
              <div className="flex items-center justify-between">
                <span className="text-lg font-semibold text-black">Your Balance</span>
                <span className={`text-xl font-bold ${mockGroup.yourBalance < 0 ? 'text-red-500' : 'text-black'}`}>
                  {mockGroup.yourBalance < 0 ? '-' : ''}${Math.abs(mockGroup.yourBalance).toLocaleString()}
                </span>
              </div>
              <p className="text-sm text-black/60 mt-1">
                {mockGroup.yourBalance < 0 ? 'You owe this amount' : 'You are owed this amount'}
              </p>
            </div>
          </div>
        </div>

        {/* Friends Section */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-black">Friends</h2>
            <div className="flex items-center space-x-3">
              <Button 
                variant="outline" 
                onClick={() => setIsViewFriendsModalOpen(true)}
                className="flex items-center space-x-2"
              >
                <Users className="w-4 h-4" />
                <span>View All ({mockGroup.friends.length})</span>
              </Button>
              <Button onClick={() => setIsAddFriendModalOpen(true)} className="flex items-center space-x-2">
                <UserPlus className="w-4 h-4" />
                <span>Add Friend</span>
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {mockGroup.friends.slice(0, 3).map((friend) => (
              <div key={friend.id} className="financial-card p-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gray-50 border border-gray-200 rounded-full flex items-center justify-center text-xl">
                    {friend.avatar}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-black">{friend.username}</h3>
                    <p className="text-xs text-black/60 font-mono">
                      {friend.walletAddress.slice(0, 6)}...{friend.walletAddress.slice(-4)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bills Section */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-black">Bills</h2>
            <div className="flex items-center space-x-3">
              <Button 
                onClick={() => setIsAddBillModalOpen(true)}
                className="flex items-center space-x-2"
              >
                <Plus className="w-4 h-4" />
                <span>Add Bill</span>
              </Button>
              <Button 
                onClick={() => setIsClearBillsModalOpen(true)}
                variant="destructive"
                className="flex items-center space-x-2"
              >
                <Receipt className="w-4 h-4" />
                <span>Clear All Bills</span>
              </Button>
            </div>
          </div>

          <div className="space-y-4">
            {mockGroup.bills.map((bill) => (
              <div key={bill.id} className="financial-card p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-black">{bill.name}</h3>
                    <p className="text-sm text-black/60">Paid by {bill.paidBy}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-bold text-black">${bill.totalAmount.toLocaleString()}</p>
                    <p className="text-sm text-black/60">Total amount</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <h4 className="text-sm font-medium text-black">Debts:</h4>
                  {bill.debts.map((debt, index) => {
                    const isSettled = Math.random() > 0.5; // Mock settlement status
                    return (
                      <div key={index} className={`flex items-center justify-between py-2 px-3 rounded-lg border ${
                        isSettled 
                          ? 'bg-green-50 border-green-200' 
                          : 'bg-gray-50 border-gray-200'
                      }`}>
                        <div className="flex items-center space-x-2">
                          <span className="text-sm text-black">{debt.username}</span>
                          {isSettled && (
                            <span className="text-xs bg-green-100 text-green-600 px-2 py-1 rounded-full">
                              Settled
                            </span>
                          )}
                        </div>
                        <span className={`text-sm font-semibold ${
                          isSettled ? 'text-green-600' : 'text-black'
                        }`}>
                          ${debt.amount.toLocaleString()}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* Add Friend Modal */}
      <Modal open={isAddFriendModalOpen} onOpenChange={setIsAddFriendModalOpen}>
        <ModalContent>
          <ModalHeader>
            <ModalTitle>Add Friend to Group</ModalTitle>
            <ModalDescription>
              Add a friend by entering their username or wallet address.
            </ModalDescription>
          </ModalHeader>

          <div className="py-4">
            <div>
              <label className="block text-sm font-medium text-black mb-2">
                Username or Wallet Address
              </label>
              <input
                type="text"
                value={newFriendInput}
                onChange={(e) => setNewFriendInput(e.target.value)}
                placeholder="Enter username or wallet address..."
                className="w-full px-4 py-3 bg-white border border-black/20 rounded-xl text-black placeholder-black/40 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200"
              />
            </div>
          </div>

          <ModalFooter>
            <Button variant="outline" onClick={() => setIsAddFriendModalOpen(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleAddFriend}
              disabled={!newFriendInput.trim() || isLoading}
            >
              {isLoading ? 'Adding...' : 'Add Friend'}
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* View All Friends Modal */}
      <Modal open={isViewFriendsModalOpen} onOpenChange={setIsViewFriendsModalOpen}>
        <ModalContent className="sm:max-w-2xl">
          <ModalHeader>
            <ModalTitle>All Friends in Group</ModalTitle>
            <ModalDescription>
              Complete list of friends in {mockGroup.name}
            </ModalDescription>
          </ModalHeader>

          <div className="py-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {mockGroup.friends.map((friend) => (
                <div key={friend.id} className="financial-card p-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-gray-50 border border-gray-200 rounded-full flex items-center justify-center text-2xl">
                      {friend.avatar}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-black">{friend.username}</h3>
                      <p className="text-xs text-black/60 font-mono">
                        {friend.walletAddress.slice(0, 6)}...{friend.walletAddress.slice(-4)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <ModalFooter>
            <Button variant="outline" onClick={() => setIsViewFriendsModalOpen(false)}>
              Close
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* Add Bill Modal */}
      <Modal open={isAddBillModalOpen} onOpenChange={(open) => {
        if (!open) {
          resetBillModal();
        }
        setIsAddBillModalOpen(open);
      }}>
        <ModalContent className="sm:max-w-lg">
          <ModalHeader>
            <ModalTitle>Add New Bill</ModalTitle>
            <ModalDescription>
              Create a new bill for the group expenses.
            </ModalDescription>
          </ModalHeader>

          {/* Tabs */}
          <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg mb-6">
            <button
              onClick={() => setBillTab('manual')}
              className={`flex-1 flex items-center justify-center space-x-2 py-2 px-4 rounded-md text-sm font-medium transition-all duration-200 ${
                billTab === 'manual'
                  ? 'bg-white text-black shadow-sm'
                  : 'text-black/60 hover:text-black'
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>Manual Entry</span>
            </button>
            <button
              onClick={() => setBillTab('receipt')}
              className={`flex-1 flex items-center justify-center space-x-2 py-2 px-4 rounded-md text-sm font-medium transition-all duration-200 ${
                billTab === 'receipt'
                  ? 'bg-white text-black shadow-sm'
                  : 'text-black/60 hover:text-black'
              }`}
            >
              <Upload className="w-4 h-4" />
              <span>Upload Receipt</span>
            </button>
          </div>

          <div className="py-4 space-y-4">
            {billTab === 'manual' ? (
              <>
                <div>
                  <label className="block text-sm font-medium text-black mb-2">
                    Bill Name
                  </label>
                  <input
                    type="text"
                    value={newBillData.name}
                    onChange={(e) => setNewBillData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="e.g., Dinner at Restaurant"
                    className="w-full px-4 py-3 bg-white border border-black/20 rounded-xl text-black placeholder-black/40 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-black mb-2">
                    Amount
                  </label>
                  <input
                    type="number"
                    value={newBillData.amount}
                    onChange={(e) => setNewBillData(prev => ({ ...prev, amount: e.target.value }))}
                    placeholder="0.00"
                    step="0.01"
                    className="w-full px-4 py-3 bg-white border border-black/20 rounded-xl text-black placeholder-black/40 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200"
                  />
                </div>
              </>
            ) : (
              <div>
                <label className="block text-sm font-medium text-black mb-2">
                  Upload Receipt
                </label>
                {!uploadedReceipt ? (
                  <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-primary transition-colors duration-200">
                    <input
                      type="file"
                      accept="image/*,.pdf"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleReceiptUpload(file);
                      }}
                      className="hidden"
                      id="receipt-upload"
                    />
                    <label htmlFor="receipt-upload" className="cursor-pointer">
                      <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-black font-medium mb-2">Click to upload receipt</p>
                      <p className="text-black/60 text-sm">Supports JPG, PNG, PDF</p>
                    </label>
                  </div>
                ) : (
                  <div className="bg-gray-50 border border-gray-200 rounded-xl p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <FileText className="w-8 h-8 text-primary" />
                        <div>
                          <p className="text-black font-medium">{uploadedReceipt.name}</p>
                          <p className="text-black/60 text-sm">
                            {(uploadedReceipt.size / 1024).toFixed(1)} KB
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          setUploadedReceipt(null);
                          setExtractedData(null);
                          setNewBillData(prev => ({ ...prev, name: '', amount: '' }));
                        }}
                        className="text-black/40 hover:text-black/60"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                    
                    {isLoading && (
                      <div className="mt-4 flex items-center space-x-2 text-primary">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span className="text-sm">Extracting data from receipt...</span>
                      </div>
                    )}

                    {extractedData && !isLoading && (
                      <div className="mt-4 space-y-3">
                        <div className="bg-white border border-gray-200 rounded-lg p-3">
                          <label className="block text-xs font-medium text-black/60 mb-1">
                            Extracted Bill Name
                          </label>
                          <input
                            type="text"
                            value={newBillData.name}
                            onChange={(e) => setNewBillData(prev => ({ ...prev, name: e.target.value }))}
                            className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-black text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                          />
                        </div>
                        <div className="bg-white border border-gray-200 rounded-lg p-3">
                          <label className="block text-xs font-medium text-black/60 mb-1">
                            Extracted Amount
                          </label>
                          <input
                            type="number"
                            value={newBillData.amount}
                            onChange={(e) => setNewBillData(prev => ({ ...prev, amount: e.target.value }))}
                            step="0.01"
                            className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-black text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-black mb-2">
                Paid By
              </label>
              <select
                value={newBillData.paidBy}
                onChange={(e) => setNewBillData(prev => ({ ...prev, paidBy: e.target.value }))}
                className="w-full px-4 py-3 bg-white border border-black/20 rounded-xl text-black focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200"
              >
                <option value="you">You</option>
                {mockGroup.friends.map((friend) => (
                  <option key={friend.id} value={friend.username}>
                    {friend.username}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <ModalFooter>
            <Button variant="outline" onClick={() => {
              resetBillModal();
              setIsAddBillModalOpen(false);
            }}>
              Cancel
            </Button>
            <Button 
              onClick={handleAddBill}
              disabled={!newBillData.name.trim() || !newBillData.amount.trim() || isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  {billTab === 'receipt' ? 'Processing...' : 'Adding...'}
                </>
              ) : (
                'Add Bill'
              )}
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* Clear Bills Modal */}
      <Modal open={isClearBillsModalOpen} onOpenChange={setIsClearBillsModalOpen}>
        <ModalContent>
          <ModalHeader>
            <ModalTitle>Clear All Outstanding Bills</ModalTitle>
            <ModalDescription>
              This will settle all outstanding debts in this group. Are you sure you want to proceed?
            </ModalDescription>
          </ModalHeader>

          <div className="py-4">
            <div className="bg-gray-50 border border-gray-200 rounded-xl p-4">
              <h4 className="font-semibold text-black mb-2">Total Outstanding Debt</h4>
              <p className="text-2xl font-bold text-black">${calculateTotalDebt().toLocaleString()}</p>
              <p className="text-sm text-black/60 mt-1">
                This amount will be settled across all bills in the group.
              </p>
            </div>
          </div>

          <ModalFooter>
            <Button variant="outline" onClick={() => setIsClearBillsModalOpen(false)}>
              Cancel
            </Button>
            <Button 
              variant="destructive"
              onClick={handleClearAllBills}
              disabled={isLoading}
            >
              {isLoading ? 'Processing...' : 'Clear All Bills'}
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </div>
  );
}
