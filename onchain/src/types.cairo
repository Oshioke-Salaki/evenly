use starknet::ContractAddress;

#[derive(Drop, Serde, starknet::Store)]
pub struct Group {
    pub group_id: u256,
    pub name: felt252, // "Lagos Beach Trip"
    pub creator: ContractAddress,
    // members: Array<ContractAddress>, // I'll think of another way to handle this, maybe a Vec
    // token: ContractAddress, // this will be universal not just for a group
    pub status: GroupStatus,
    pub created_at: u64,
    pub total_expenses: u256,     // Track total expenses
    pub total_owed: u256,         // Track total amount owed (sum of positive balances)
    pub creditor_count: u32,      // Number of people owed money
}

#[derive(Drop, Serde, starknet::Store, PartialEq)]
pub enum GroupStatus {
    #[default]
    Open,
    Closed,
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
pub struct Balance {
    pub user: ContractAddress,
    pub group_id: u256,
    pub amount: i128 // Can be positive (owed) or negative (owes)
}
