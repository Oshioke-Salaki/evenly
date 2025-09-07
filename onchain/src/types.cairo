use starknet::ContractAddress;

#[derive(Drop, Serde, starknet::Store, Clone)]
pub struct Group {
    pub group_id: u256,
    pub name: felt252, // "Lagos Beach Trip"
    pub emoji: ByteArray,
    pub creator: ContractAddress,
    pub status: felt252, // GroupStatus
    pub created_at: u64,
    pub total_expenses: u256, // Track total expenses (in cents)
    pub total_owed: u256, // Track total amount owed (sum of positive balances)
    pub creditor_count: u32, // Number of people owed money
    pub total_members: u32,
}

#[derive(Drop, Serde, starknet::Store, PartialEq)]
pub enum GroupStatus {
    #[default]
    Open,
    Closed,
}

impl GroupStatusIntoFelt252 of Into<GroupStatus, felt252> {
    fn into(self: GroupStatus) -> felt252 {
        match self {
            GroupStatus::Open => 'Open',
            GroupStatus::Closed => 'Closed',
        }
    }
}

impl Felt252TryIntoGroupStatus of TryInto<felt252, GroupStatus> {
    fn try_into(self: felt252) -> Option<GroupStatus> {
        if self == 'Open' {
            Option::Some(GroupStatus::Open)
        } else if self == 'Closed' {
            Option::Some(GroupStatus::Closed)
        } else {
            Option::None
        }
    }
}


#[derive(Drop, Serde, starknet::Store, Clone)]
pub struct Expense {
    pub expense_id: u256,
    pub group_id: u256,
    pub payer: ContractAddress,
    pub amount: u256,
    pub description: ByteArray, // "Airbnb for 2 nights"
    pub timestamp: u64,
}

#[derive(Drop, Serde, starknet::Store)]
pub struct User {
    pub address: ContractAddress,
    pub username: felt252, // "tolu_lagos"
    pub registered_at: u64,
}

#[derive(Drop, Serde, starknet::Store, Clone)]
pub struct ExpenseDebt {
    pub debt_id: u256, // Unique debt ID
    pub group_id: u256,
    pub expense_id: u256,
    pub debtor: ContractAddress,
    pub amount: u256, // Amount owed (in USDC wei)
    pub is_settled: bool,
    pub settled_at: u64 // Timestamp when settled (0 if not settled)
}
