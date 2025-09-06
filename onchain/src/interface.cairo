use broke_together::types::*;
use broke_together::utils::i129::i129;
use starknet::ContractAddress;

#[starknet::interface]
pub trait IBrokeTogether<TContractState> {
    // Group management functions
    fn create_group(ref self: TContractState, name: felt252, emoji: ByteArray) -> u256;
    fn add_member(ref self: TContractState, group_id: u256, member: ContractAddress);
    fn close_group(ref self: TContractState, group_id: u256);
    fn get_group(self: @TContractState, group_id: u256) -> Group;
    fn get_group_member_count(self: @TContractState, group_id: u256) -> u32;
    fn get_group_members(self: @TContractState, group_id: u256) -> Span<ContractAddress>;
    fn is_group_member(self: @TContractState, group_id: u256, user: ContractAddress) -> bool;
    fn is_group_settled(self: @TContractState, group_id: u256) -> bool;
    fn get_user_total_debt(self: @TContractState, user: ContractAddress) -> u256;
    fn get_user_total_credit(self: @TContractState, user: ContractAddress) -> u256;
    fn get_user_net_balance_global(self: @TContractState, user: ContractAddress) -> i129;

    // Expense management functions
    fn add_expense(
        ref self: TContractState, group_id: u256, amount: u256, description: ByteArray,
    ) -> u256;
    fn get_expense(self: @TContractState, expense_id: u256) -> Expense;
    fn get_group_expenses(self: @TContractState, group_id: u256) -> Span<Expense>;
    fn get_group_expense_count(self: @TContractState, group_id: u256) -> u256;

    // Balance functions
    fn get_user_balance(self: @TContractState, user: ContractAddress, group_id: u256) -> i129;
    fn get_balance(self: @TContractState, group_id: u256) -> i129;
    fn settle_balance(ref self: TContractState, group_id: u256) -> u256;

    // Per-expense debt management
    fn settle_expense(ref self: TContractState, expense_id: u256) -> u256;
    fn get_user_expense_debts(
        self: @TContractState, user: ContractAddress, group_id: u256,
    ) -> Span<ExpenseDebt>;
    fn get_expense_debts(self: @TContractState, expense_id: u256) -> Span<ExpenseDebt>;
    fn get_expense_debt(self: @TContractState, debt_id: u256) -> ExpenseDebt;
    fn is_expense_settled_by_user(
        self: @TContractState, expense_id: u256, user: ContractAddress,
    ) -> bool;
    fn get_user_debt_for_expense(
        self: @TContractState, user: ContractAddress, expense_id: u256,
    ) -> u256;

    // Username system functions
    fn register_username(ref self: TContractState, username: felt252);
    fn get_address_by_username(self: @TContractState, username: felt252) -> ContractAddress;
    fn add_member_by_username(ref self: TContractState, group_id: u256, username: felt252);
    fn get_username_by_address(self: @TContractState, address: ContractAddress) -> felt252;
    fn get_user_groups(self: @TContractState, user: ContractAddress) -> Span<u256>;
}
