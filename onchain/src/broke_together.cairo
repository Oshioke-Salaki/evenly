#[starknet::contract]
pub mod BrokeTogether {
    use broke_together::constant::USDC_SCALE;
    use broke_together::interface::IBrokeTogether;
    use broke_together::types::*;
    use core::num::traits::Zero;
    use openzeppelin_token::erc20::interface::{IERC20Dispatcher, IERC20DispatcherTrait};
    use starknet::storage::{
        Map, MutableVecTrait, StoragePathEntry, StoragePointerReadAccess, StoragePointerWriteAccess,
        Vec, VecTrait,
    };
    use starknet::{ContractAddress, get_block_timestamp, get_caller_address, get_contract_address};

    #[storage]
    struct Storage {
        group_count: u256,
        group_members: Map<u256, Vec<ContractAddress>>, // group_id -> members
        groups: Map<u256, Group>, // group_id -> Group
        expenses: Map<u256, Expense>, // expense_id -> Expense
        group_expenses: Map<u256, Vec<u256>>, // group_id -> Vec<expense_id>
        user_balances: Map<(ContractAddress, u256), i128>,
        token: IERC20Dispatcher,
    }

    #[event]
    #[derive(Drop, starknet::Event)]
    pub enum Event {
        GroupCreated: GroupCreated,
        ExpenseAdded: ExpenseAdded,
        BalanceSettled: BalanceSettled,
        BalanceWithdrawn: BalanceWithdrawn,
    }

    #[derive(Drop, starknet::Event)]
    pub struct GroupCreated {
        #[key]
        group_id: u256,
        name: felt252,
        creator: ContractAddress,
        created_at: u64,
    }

    #[derive(Drop, starknet::Event)]
    pub struct ExpenseAdded {
        #[key]
        group_id: u256,
        #[key]
        expense_id: u256,
        payer: ContractAddress,
        amount: u256,
        description: ByteArray,
        timestamp: u64,
    }

    #[derive(Drop, starknet::Event)]
    pub struct BalanceSettled {
        #[key]
        group_id: u256,
        #[key]
        user: ContractAddress,
        amount: u256,
    }

    #[derive(Drop, starknet::Event)]
    pub struct BalanceWithdrawn {
        #[key]
        group_id: u256,
        #[key]
        user: ContractAddress,
        amount: u256,
    }

    #[constructor]
    fn constructor(ref self: ContractState, token: ContractAddress) {
        self.token.write(IERC20Dispatcher { contract_address: token });
    }

    #[abi(embed_v0)]
    impl BrokeTogetherImpl of IBrokeTogether<ContractState> {
        fn create_group(ref self: ContractState, name: felt252) -> u256 {
            let group_id = self._get_group_id();
            let caller = get_caller_address();

            assert(!name.is_zero(), 'Group name cannot be empty');
            assert(!caller.is_zero(), 'Caller address cannot be zero');

            let group = Group {
                group_id,
                name,
                creator: get_caller_address(),
                status: GroupStatus::Open,
                created_at: get_block_timestamp(),
            };

            self.groups.entry(group_id).write(group);
            self.group_members.entry(group_id).push(caller);
            self.group_count.write(group_id);

            self
                .emit(
                    Event::GroupCreated(
                        GroupCreated {
                            group_id,
                            name,
                            creator: get_caller_address(),
                            created_at: get_block_timestamp(),
                        },
                    ),
                );

            group_id
        }

        fn add_member(ref self: ContractState, group_id: u256, member: ContractAddress) {
            let caller = get_caller_address();
            let group = self.groups.entry(group_id).read();
            assert(caller == group.creator, 'Only creator can add members');
            assert(group.status == GroupStatus::Open, 'Group is closed');
            assert(!member.is_zero(), 'Member address cannot be zero');
            assert(!self.is_group_member(group_id, member), 'Already a member');

            self.group_members.entry(group_id).push(member);
        }

        fn is_group_member(self: @ContractState, group_id: u256, user: ContractAddress) -> bool {
            let members = self._get_group_members(group_id);
            for member in members {
                if *member == user {
                    return true;
                }
            }

            false
        }

        fn get_group_members(self: @ContractState, group_id: u256) -> Span<ContractAddress> {
            self._get_group_members(group_id)
        }

        fn add_expense(
            ref self: ContractState, group_id: u256, amount: u256, description: ByteArray,
        ) -> u256 {
            let caller = get_caller_address();
            let group = self.groups.entry(group_id).read();

            assert(group.created_at != 0, 'Group does not exist');
            assert(self.is_group_member(group_id, caller), 'Not a group member');
            assert(group.status == GroupStatus::Open, 'Group is closed');
            assert(amount > 0, 'Amount cannot be Zero');
            assert(description.len() > 0, 'Description cannot be empty');

            let expense_id = self.get_group_expense_count(group_id) + 1;

            let expense = Expense {
                expense_id,
                group_id,
                payer: caller,
                amount,
                description: description.clone(),
                timestamp: get_block_timestamp(),
            };

            self.expenses.entry(expense_id).write(expense);
            self.group_expenses.entry(group_id).push(expense_id);

            // Update all member balances based on this expense
            self._update_balances_after_expense(group_id, amount, caller);

            self
                .emit(
                    Event::ExpenseAdded(
                        ExpenseAdded {
                            group_id,
                            expense_id,
                            payer: caller,
                            amount,
                            description: description.clone(),
                            timestamp: get_block_timestamp(),
                        },
                    ),
                );

            expense_id
        }

        fn get_group_expense_count(self: @ContractState, group_id: u256) -> u256 {
            self.group_expenses.entry(group_id).len().into()
        }

        fn get_balance(self: @ContractState, group_id: u256) -> i128 {
            self.get_user_balance(get_caller_address(), group_id)
        }

        // Positive = user is owed money, Negative = user owes money
        fn get_user_balance(self: @ContractState, user: ContractAddress, group_id: u256) -> i128 {
            self.user_balances.entry((user, group_id)).read()
        }

        fn get_group_expenses(self: @ContractState, group_id: u256) -> Span<Expense> {
            let expense_ids = self._get_group_expense_ids(group_id);

            let mut expenses = array![];
            for expense_id in expense_ids {
                let expense = self.expenses.entry(*expense_id).read();
                expenses.append(expense);
            }

            expenses.span()
        }

        fn get_expense(self: @ContractState, expense_id: u256) -> Expense {
            let expense = self.expenses.entry(expense_id).read();
            assert(expense.expense_id != 0, 'Expense does not exist');
            expense
        }

fn settle_balance(ref self: ContractState, group_id: u256) -> u256 {
    let caller = get_caller_address();
    let user_balance = self.get_user_balance(caller, group_id);
    
    assert(user_balance < 0, 'No balance to settle');
    
    let debt_amount: u256 = (-user_balance).try_into().unwrap();
    let group = self.groups.entry(group_id).read();
    
    assert(group.total_owed > 0, 'No one to pay');
    assert(group.creditor_count > 0, 'No creditors');
    
    self._distribute_to_all_creditors(group_id, caller, debt_amount, group.total_owed);
    
    // Update group totals after settlement
    self._update_group_after_settlement(group_id, debt_amount);
    
    // Set settler balance to 0
    self.user_balances.entry((caller, group_id)).write(0);
    
    debt_amount
}

        // Users who are OWED money withdraw from contract
        fn withdraw_balance(ref self: ContractState, group_id: u256) -> u256 {
            let caller = get_caller_address();
            let user_balance = self.get_user_balance(caller, group_id);

            println!("user_balance: {}", user_balance);

            // Only people who are OWED money can withdraw
            assert(user_balance > 0, 'No balance to withdraw');

            let owed_amount: u128 = user_balance.try_into().unwrap();
            let amount_u256: u256 = owed_amount.into();

            // Transfer USDC from contract to user
            self.token.read().transfer(caller, amount_u256);

            // Set user's balance to 0
            self.user_balances.entry((caller, group_id)).write(0);

            // Emit event
            self.emit(BalanceWithdrawn { group_id, user: caller, amount: amount_u256 });

            amount_u256
        }

        // Check how much a user can withdraw
        fn get_withdrawable_amount(
            self: @ContractState, user: ContractAddress, group_id: u256,
        ) -> u256 {
            let balance = self.get_user_balance(user, group_id);
            if balance > 0 {
                let bal_u128: u128 = balance.try_into().unwrap();
                bal_u128.into()
            } else {
                0 // User owes money or is even, nothing to withdraw
            }
        }

        // Check if everyone in group has zero balance
        fn is_group_settled(self: @ContractState, group_id: u256) -> bool {
            let members = self._get_group_members(group_id);

            for member in members {
                let balance = self.get_user_balance(*member, group_id);
                if balance != 0 {
                    return false; // Someone still owes or is owed money
                }
            }

            true
        }
    }

    #[generate_trait]
    pub impl InternalFunctions of InternalFunctionsTrait {
        fn _get_group_id(self: @ContractState) -> u256 {
            self.group_count.read() + 1
        }

        fn _get_group_members(self: @ContractState, group_id: u256) -> Span<ContractAddress> {
            let mut members = array![];
            let members_vec = self.group_members.entry(group_id);
            let len = members_vec.len();
            for i in 0..len {
                members.append(members_vec.at(i).read());
            }

            members.span()
        }

        // Amount in cents, will be converted to USDC wei
        fn _update_balances_after_expense(
            ref self: ContractState, group_id: u256, expense_amount: u256, payer: ContractAddress,
        ) {
            // Get all group members
            let members = self._get_group_members(group_id);
            let member_count: i128 = members.len().into();
            let scaled_amount: u128 = expense_amount.try_into().unwrap()
                * USDC_SCALE.into()
                / 100_u128;
            let amount_i128: i128 = scaled_amount.try_into().unwrap();

            // Calculate split amount per person
            let split_amount: i128 = amount_i128 / member_count;
            let remainder = amount_i128 % member_count;

            // Update balances for each member
            for member in members {
                let current_balance = self.user_balances.entry((*member, group_id)).read();
                let mut new_balance: i128 = 0;

                if *member == payer {
                    // Payer gets credited for everyone else's share
                    new_balance = current_balance + (amount_i128 - split_amount);
                    // Note: Payer still "pays" their own split, so net is (amount - split)
                } else {
                    // Other members owe their split
                    new_balance = current_balance - split_amount;
                }

                self.user_balances.entry((*member, group_id)).write(new_balance);
            }

             // Update group totals
    let mut group = self.groups.entry(group_id).read();
    group.total_expenses += expense_amount;
    
    // Recalculate total_owed and creditor_count
    let mut new_total_owed: u256 = 0;
    let mut new_creditor_count: u32 = 0;
    
    for member in members {
        let balance = self.user_balances.entry((*member, group_id)).read();
        if balance > 0 {
            new_total_owed += balance.try_into().unwrap();
            new_creditor_count += 1;
        }
    }
    
    group.total_owed = new_total_owed;
    group.creditor_count = new_creditor_count;
    self.groups.entry(group_id).write(group);


            // Handle remainder (if any), give remainder to payer
            if remainder > 0 {
                let payer_balance = self.user_balances.entry((payer, group_id)).read();
                self.user_balances.entry((payer, group_id)).write(payer_balance + remainder.into());
            }
        }

        fn _get_group_expense_ids(self: @ContractState, group_id: u256) -> Span<u256> {
            let mut expense_ids = array![];
            let expenses_vec = self.group_expenses.entry(group_id);
            let len = expenses_vec.len();

            for i in 0..len {
                expense_ids.append(expenses_vec.at(i).read());
            }

            expense_ids.span()
        }

        fn _get_creditors_and_total(self: @ContractState, group_id: u256) -> (Span<(ContractAddress, u256)>, u256) {
    let members = self._get_group_members(group_id);
    let mut creditors = array![];
    let mut total_owed: u256 = 0;
    
    for member in members {
        let balance = self.user_balances.entry((*member, group_id)).read();
        if balance > 0 {
            let owed_amount: felt252 = balance.try_into().unwrap();
            creditors.append((*member, owed_amount.into()));
            total_owed += owed_amount;
        }
    }
    
    (creditors.span(), total_owed)
}

fn _distribute_to_creditors(
    ref self: ContractState,
    creditors: Span<(ContractAddress, u256)>,
    total_owed: u256,
    settlement_amount: u256
) {
    let mut total_distributed: u256 = 0;
    let len = creditors.len();
    
    let mut i = 0;
    while i < len {
        let (creditor, amount_owed) = *creditors.at(i);
        
        let creditor_share = if i == len - 1 {
            // Give remainder to last creditor to handle rounding
            settlement_amount - total_distributed
        } else {
            (amount_owed * settlement_amount) / total_owed
        };
        
        if creditor_share > 0 {
            // Transfer from contract to creditor
            self.token.read().transfer(creditor, creditor_share);
            
            // Update creditor's balance
            let current_balance = self.user_balances.entry((creditor, group_id)).read();
            let new_balance = current_balance - creditor_share.try_into().unwrap();
            self.user_balances.entry((creditor, group_id)).write(new_balance);
            
            total_distributed += creditor_share;
        }
        
        i += 1;
    }
}
    }
}
