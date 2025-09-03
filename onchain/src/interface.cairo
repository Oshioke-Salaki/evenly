use broke_together::types::*;
use starknet::ContractAddress;


#[starknet::interface]
pub trait IBrokeTogether<TContractState> {
    fn create_group(ref self: TContractState, name: felt252) -> u256;
    fn add_member(ref self: TContractState, group_id: u256, member: ContractAddress);
    //    fn close_group(ref self: TContractState, group_id: felt252);
    fn add_expense(
        ref self: TContractState, group_id: u256, amount: u256, description: ByteArray,
    ) -> u256;
    fn settle_balance(ref self: TContractState, group_id: u256) -> u256;
    fn withdraw_balance(ref self: TContractState, group_id: u256) -> u256;
    fn get_withdrawable_amount(
        self: @TContractState, user: ContractAddress, group_id: u256,
    ) -> u256;
    fn is_group_settled(self: @TContractState, group_id: u256) -> bool;

    fn is_group_member(self: @TContractState, group_id: u256, user: ContractAddress) -> bool;
    fn get_group_members(self: @TContractState, group_id: u256) -> Span<ContractAddress>;
    fn get_group_expense_count(self: @TContractState, group_id: u256) -> u256;
    fn get_user_balance(self: @TContractState, user: ContractAddress, group_id: u256) -> i128;
    fn get_group_expenses(self: @TContractState, group_id: u256) -> Span<Expense>;
    fn get_expense(self: @TContractState, expense_id: u256) -> Expense;
    fn get_balance(self: @TContractState, group_id: u256) -> i128;
    //    fn get_user_balance(self: @TContractState, user: ContractAddress, group_id: felt252) ->
//    i128;
//    fn get_group_balances(self: @TContractState, group_id: felt252) -> i128;
//     fn get_group_expenses(self: @TContractState, group_id: felt252) -> Array<Expense>;

}

