"use client";

import { useEffect, useState } from "react";
import { 
  Users, 
  Plus, 
  UserPlus, 
  Receipt, 
  Wallet, 
  Activity, 
  PieChart, 
  Calendar, 
  CreditCard, 
  CheckCircle, 
  Clock, 
  AlertCircle, 
  ArrowRight, 
  MoreHorizontal 
} from "lucide-react";
import { Button } from "@/components/ui/button";
import ClearBillsModal from "../../components/ClearBillsModal";
import AddBillModal from "../../components/AddBillModal";
import AllFriendsModal from "../../components/AllFriendsModal";
import AddFriendModal from "../../components/AddFriendModal";
import BillCard from "../../components/BillCard";
import FriendCard from "../../components/FriendCard";
import GroupSummary from "../../components/GroupSummary";
import GroupHeader from "../../components/GroupHeader";
import GroupDetailsSkeleton from "../../components/GroupDetailsSkeleton";
import { readContractRaw, useContractRead } from "@/hooks/useBlockchain";
import { BROKE_TOGETHER_ABI } from "@/abi/broketogether_abi";
import { useParams, useSearchParams } from "next/navigation";
import { formatStarknetAddress } from "@/lib/utils";
import { shortString } from "starknet";

// Mock data for the group
const mockGroup = {
  id: "1",
  name: "Weekend Trip",
  emoji: "🏖️",
  members: 4,
  totalOwed: 1250.75,
  yourBalance: -125.5,
  isSettled: false,
  friends: [
    {
      id: "1",
      username: "alice_crypto",
      walletAddress: "0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6",
      avatar: "👩",
    },
    {
      id: "2",
      username: "bob_traveler",
      walletAddress: "0x8f2e4a1b9c7d3e5f6a8b2c4d6e8f0a2b4c6d8e",
      avatar: "👨",
    },
    {
      id: "3",
      username: "charlie_explorer",
      walletAddress: "0x3a5b7c9d1e2f4a6b8c0d2e4f6a8b0c2d4e6f8a",
      avatar: "🧑",
    },
  ],
  bills: [
    {
      id: "1",
      name: "Hotel Booking",
      totalAmount: 800.0,
      paidBy: "alice_crypto",
      debts: [
        { userId: "2", username: "bob_traveler", amount: 200.0 },
        { userId: "3", username: "charlie_explorer", amount: 200.0 },
        { userId: "4", username: "you", amount: 200.0 },
      ],
    },
    {
      id: "2",
      name: "Dinner at Restaurant",
      totalAmount: 150.75,
      paidBy: "bob_traveler",
      debts: [
        { userId: "1", username: "alice_crypto", amount: 50.25 },
        { userId: "3", username: "charlie_explorer", amount: 50.25 },
        { userId: "4", username: "you", amount: 50.25 },
      ],
    },
    {
      id: "3",
      name: "Gas for Road Trip",
      totalAmount: 300.0,
      paidBy: "charlie_explorer",
      debts: [
        { userId: "1", username: "alice_crypto", amount: 100.0 },
        { userId: "2", username: "bob_traveler", amount: 100.0 },
        { userId: "4", username: "you", amount: 100.0 },
      ],
    },
  ],
};

export default function GroupDetailsPage() {
  const { id: group_id } = useParams();
  // Modals
  const [isAddFriendModalOpen, setIsAddFriendModalOpen] = useState(false);
  const [isClearBillsModalOpen, setIsClearBillsModalOpen] = useState(false);
  const [isViewFriendsModalOpen, setIsViewFriendsModalOpen] = useState(false);
  const [isAddBillModalOpen, setIsAddBillModalOpen] = useState(false);

  //
  const [groupData, setGroupData] = useState<any>(undefined);
  const [groupMembersData, setGroupMembersData] = useState<
    { username: string; address: string }[]
  >([]);
  // Contract reads
  const { data: group_members_addresses } = useContractRead(
    BROKE_TOGETHER_ABI,
    "get_group_members",
    group_id ? [group_id] : undefined
  );

  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    async function fetchGroupInfo() {
      if (!group_id) return;

      setIsLoading(true);

      try {
        console.log(group_id);
        const groupResult: any = await readContractRaw("get_group", [group_id]);

        console.log(groupResult);
        setGroupData(groupResult);
      } catch (err) {
        console.log(err);
      } finally {
        setIsLoading(false);
      }
    }

    fetchGroupInfo();
  }, [group_id]);


  

  useEffect(() => {
    async function fetchMembers() {
      if (!group_members_addresses || !group_members_addresses.length) return;

      setIsLoading(true);
      try {
        console.log(group_members_addresses);
        const memberResults = await Promise.all(
          group_members_addresses.map(async (address: string) => {
            const username = await readContractRaw("get_username_by_address", [
              address,
            ]);
            return {
              username: shortString.decodeShortString(username as string),
              address: formatStarknetAddress(address),
            };
          })
        );

        console.log(memberResults);
        setGroupMembersData(memberResults);
      } catch (err) {
        console.log(err);
      } finally {
        setIsLoading(false);
      }
    }

    fetchMembers();
  }, [group_members_addresses]);




  if (!groupData || isLoading) {
    return <GroupDetailsSkeleton />;
  }

  // Calculate stats from real data
  const totalOwed = mockGroup.bills.reduce((sum, bill) => sum + bill.totalAmount, 0);
  const yourBalance = mockGroup.yourBalance; 
  const activeBills = mockGroup.bills.length; 
  const settledPercentage = 0; 

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-gray-50 to-gray-100">
      <GroupHeader group={groupData} />

      <main className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Hero Section */}
        <div className="mb-8">
          <div className="bg-black rounded-3xl p-8 text-white relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-black via-gray-900 to-black"></div>
            <div className="relative z-10">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-3xl font-bold mb-2">Group Overview</h1>
                  <p className="text-gray-300 text-lg">Track expenses and settle debts easily</p>
                </div>
                <div className="text-right">
                  <div className="text-4xl font-bold">${totalOwed.toLocaleString()}</div>
                  <div className="text-gray-400">Total Group Spending</div>
                </div>
              </div>
            </div>
            <div className="absolute -top-10 -right-10 w-40 h-40 bg-blue-500/10 rounded-full"></div>
            <div className="absolute -bottom-5 -left-5 w-32 h-32 bg-blue-500/5 rounded-full"></div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-2xl p-4 border border-gray-200 shadow-sm">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center">
                <Wallet className="w-5 h-5 text-gray-700" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Your Balance</p>
                <p className={`text-lg font-bold ${yourBalance < 0 ? 'text-red-600' : 'text-black'}`}>
                  {yourBalance < 0 ? '-' : '+'}${Math.abs(yourBalance).toFixed(2)}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-gray-200 shadow-sm">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center">
                <Users className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Members</p>
                <p className="text-lg font-bold text-black">{groupMembersData.length}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-gray-200 shadow-sm">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center">
                <Activity className="w-5 h-5 text-gray-700" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Active Bills</p>
                <p className="text-lg font-bold text-black">{activeBills}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-gray-200 shadow-sm">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center">
                <PieChart className="w-5 h-5 text-gray-700" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Settled</p>
                <p className="text-lg font-bold text-black">{settledPercentage}%</p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Bills Section - Takes 2 columns */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-black">Recent Bills</h2>
                <div className="flex space-x-2">
              <Button
                    variant="outline"
                    size="sm"
                    className="border-gray-300 hover:bg-gray-50"
                onClick={() => setIsAddBillModalOpen(true)}
              >
                    <Plus className="w-4 h-4 mr-2" />
                    Add Bill
              </Button>
              <Button
                    variant="outline"
                    size="sm"
                    className="border-gray-300 hover:bg-gray-50"
                onClick={() => setIsClearBillsModalOpen(true)}
              >
                    <Receipt className="w-4 h-4 mr-2" />
                    Clear All
              </Button>
            </div>
          </div>

          <div className="space-y-4">
            {mockGroup.bills.map((bill, i) => (
                  <div key={i} className="bg-gray-50 rounded-xl p-4 border border-gray-200 hover:bg-gray-100 transition-all duration-200">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center space-x-3">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                          bill.name.includes('Hotel') ? 'bg-blue-50' :
                          bill.name.includes('Dinner') ? 'bg-gray-100' :
                          'bg-gray-100'
                        }`}>
                          <CreditCard className={`w-5 h-5 ${
                            bill.name.includes('Hotel') ? 'text-blue-600' :
                            bill.name.includes('Dinner') ? 'text-gray-700' :
                            'text-gray-700'
                          }`} />
                        </div>
                        <div>
                          <h3 className="font-semibold text-black">{bill.name}</h3>
                          <div className="flex items-center space-x-2 text-sm text-gray-500">
                            <Calendar className="w-3 h-3" />
                            <span>Today</span>
                            <span>•</span>
                            <span className="text-xs bg-gray-200 px-2 py-1 rounded-full">Expense</span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-xl font-bold text-black">${bill.totalAmount.toFixed(2)}</p>
                        <div className="flex items-center space-x-1">
                          <Clock className="w-4 h-4 text-yellow-500" />
                          <span className="text-sm text-yellow-600 font-medium">Pending</span>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      {bill.debts.slice(0, 2).map((debt, debtIndex) => (
                        <div key={debtIndex} className="flex items-center justify-between py-2 px-3 bg-white rounded-lg border border-gray-200">
                          <div className="flex items-center space-x-2">
                            <span className="text-sm text-gray-600">{debt.username}</span>
                            <span className="text-xs text-gray-400">owes</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <span className="text-sm font-medium text-black">${debt.amount.toFixed(2)}</span>
                            <AlertCircle className="w-3 h-3 text-yellow-500" />
                          </div>
                        </div>
                      ))}
                      {bill.debts.length > 2 && (
                        <div className="text-center py-2">
                          <span className="text-xs text-gray-500">+{bill.debts.length - 2} more debts</span>
                        </div>
                      )}
                    </div>

                    <div className="mt-3 pt-3 border-t border-gray-200">
                      <div className="flex items-center justify-between">
                        <Button variant="ghost" size="sm" className="text-blue-600 hover:text-blue-700">
                          View Details
                          <ArrowRight className="w-3 h-3 ml-1" />
                        </Button>
                        <Button variant="ghost" size="sm" className="text-gray-500 hover:text-gray-700">
                          <MoreHorizontal className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Members Section - Takes 1 column */}
          <div>
            <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-black">Group Members</h2>
                <Button
                  variant="outline"
                  size="sm"
                  className="border-gray-300 hover:bg-gray-50"
                  onClick={() => setIsAddFriendModalOpen(true)}
                >
                  <UserPlus className="w-4 h-4 mr-2" />
                  Add Member
                </Button>
              </div>

              <div className="space-y-3">
                {groupMembersData.slice(0, 3).map((friend, i) => (
                  <div key={i} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-200 hover:bg-gray-100 transition-all duration-200">
                    <div className="flex items-center space-x-4">
                      <div className="relative">
                        <div className="w-12 h-12 bg-black rounded-full flex items-center justify-center text-white text-lg font-semibold">
                          {friend.username.charAt(0).toUpperCase()}
                        </div>
                        <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white bg-yellow-500"></div>
                      </div>
                      <div>
                        <p className="font-semibold text-black">{friend.username}</p>
                        <p className="text-sm text-gray-500">Active</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-black">$0.00</p>
                      <p className="text-xs text-gray-500 capitalize">pending</p>
                    </div>
                  </div>
                ))}
              </div>

              <Button
                variant="ghost"
                className="w-full mt-4 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                onClick={() => setIsViewFriendsModalOpen(true)}
              >
                View All Members
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>
        </div>
      </main>

      {/* Add Friend Modal */}
      <AddFriendModal
        groupId={group_id as string}
        isLoading={isLoading}
        setIsLoading={setIsLoading}
        isAddFriendModalOpen={isAddFriendModalOpen}
        setIsAddFriendModalOpen={setIsAddFriendModalOpen}
      />

      {/* View All Friends Modal */}
      <AllFriendsModal
        isViewFriendsModalOpen={isViewFriendsModalOpen}
        setIsViewFriendsModalOpen={setIsViewFriendsModalOpen}
        friends={groupMembersData}
        groupName={groupData.name}
      />

      {/* Add Bill Modal */}
      <AddBillModal
        isAddBillModalOpen={isAddBillModalOpen}
        setIsAddBillModalOpen={setIsAddBillModalOpen}
        friends={groupMembersData}
        isLoading={isLoading}
        setIsLoading={setIsLoading}
      />

      <ClearBillsModal
        isClearBillsModalOpen={isClearBillsModalOpen}
        setIsClearBillsModalOpen={setIsClearBillsModalOpen}
        bills={mockGroup.bills}
        isLoading={isLoading}
        setIsLoading={setIsLoading}
      />
    </div>
  );
}
