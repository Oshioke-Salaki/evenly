#[starknet::contract]
pub mod BrokeTogether {
    use broke_together::constant::USDC_SCALE;
    use broke_together::interface::IBrokeTogether;
    use broke_together::types::*;
    use broke_together::utils::i129::{i129, i129Trait, i129Zero};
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
        user_balances: Map<
            (ContractAddress, u256), i129,
        >, // (user, group_id) -> signed balance (i129)
        token: IERC20Dispatcher,
        username_to_address: Map<felt252, ContractAddress>, // "tolu" -> address
        address_to_username: Map<ContractAddress, felt252>, // address -> "tolu"
        debt_counter: u256, // Global debt counter
        expense_debts: Map<u256, ExpenseDebt>, // debt_id -> ExpenseDebt
        user_group_debts: Map<
            (ContractAddress, u256), Vec<u256>,
        >, // (debtor, group_id) -> Vec<debt_id>
        expense_debt_ids: Map<u256, Vec<u256>>, // expense_id -> Vec<debt_id>
        user_total_debt: Map<ContractAddress, u256>, // Total amount user owes across all groups
        user_total_credit: Map<ContractAddress, u256> // Total amount user is owed across all groups
    }

    #[event]
    #[derive(Drop, starknet::Event)]
    pub enum Event {
        GroupCreated: GroupCreated,
        ExpenseAdded: ExpenseAdded,
        BalanceSettled: BalanceSettled,
        BalanceWithdrawn: BalanceWithdrawn,
        ExpenseDebtCreated: ExpenseDebtCreated,
        ExpenseDebtSettled: ExpenseDebtSettled,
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

    #[derive(Drop, starknet::Event)]
    pub struct ExpenseDebtCreated {
        #[key]
        debt_id: u256,
        #[key]
        expense_id: u256,
        #[key]
        debtor: ContractAddress,
        group_id: u256,
        amount: u256,
    }

    #[derive(Drop, starknet::Event)]
    pub struct ExpenseDebtSettled {
        #[key]
        debt_id: u256,
        #[key]
        expense_id: u256,
        #[key]
        debtor: ContractAddress,
        group_id: u256,
        amount: u256,
        settled_at: u64,
    }

    #[constructor]
    fn constructor(ref self: ContractState, token: ContractAddress) {
        assert(!token.is_zero(), 'token address cannot be zero');
        self.token.write(IERC20Dispatcher { contract_address: token });
    }

    #[abi(embed_v0)]
    impl BrokeTogetherImpl of IBrokeTogether<ContractState> {
        fn create_group(ref self: ContractState, name: felt252, emoji: ByteArray) -> u256 {
            let group_id = self._get_group_id();
            let caller = get_caller_address();

            assert(!name.is_zero(), 'Group name cannot be empty');
            assert(!caller.is_zero(), 'Caller address cannot be zero');

            let group = Group {
                group_id,
                name,
                emoji: emoji,
                creator: get_caller_address(),
                status: GroupStatus::Open.into(),
                created_at: get_block_timestamp(),
                total_expenses: 0,
                total_owed: 0,
                creditor_count: 0,
                total_members: 1,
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
            let mut group = self.groups.entry(group_id).read();
            assert(caller == group.creator, 'Only creator can add members');
            assert(group.status == GroupStatus::Open.into(), 'Group is closed');
            assert(!member.is_zero(), 'Member address cannot be zero');
            assert(!self.is_group_member(group_id, member), 'Already a member');

            group.total_members += 1;
            self.groups.entry(group_id).write(group);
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
            assert(group.status == GroupStatus::Open.into(), 'Group is closed');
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

            // Create individual expense debts for granular settlement
            self._create_expense_debts(expense_id, group_id, amount, caller);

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

        fn get_balance(self: @ContractState, group_id: u256) -> i129 {
            self.get_user_balance(get_caller_address(), group_id)
        }

        fn get_user_balance(self: @ContractState, user: ContractAddress, group_id: u256) -> i129 {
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
            let group = self.groups.entry(group_id).read();

            assert(group.created_at != 0, 'Group does not exist');
            assert(self.is_group_member(group_id, caller), 'Not a group member');
            assert(group.status == GroupStatus::Open.into(), 'Group is closed');

            // Check if user has debt (negative balance)
            assert(user_balance.is_negative(), 'No balance to settle');
            assert(group.total_owed > 0, 'No one to pay');
            assert(group.creditor_count > 0, 'No creditors');

            // Convert debt to positive amount for token transfer
            let debt_amount: u256 = (-user_balance).try_into().unwrap();

            // Check allowance and balance
            let allowance = self.token.read().allowance(caller, get_contract_address());
            assert(allowance >= debt_amount, 'Insufficient allowance');

            let user_token_balance = self.token.read().balance_of(caller);
            assert(user_token_balance >= debt_amount, 'Insufficient token balance');

            // Mark all unsettled individual expense debts as settled
            self._settle_all_user_expense_debts(caller, group_id);

            // Distribute payment proportionally to all creditors
            self._distribute_settlement_to_creditors(group.clone(), caller, debt_amount);

            // Set settler balance to zero AND update global totals
            let old_settler_balance = user_balance; // Store old balance
            let new_settler_balance = i129Zero::zero();
            self.user_balances.entry((caller, group_id)).write(new_settler_balance);

            // Update global totals for settler's balance change
            self._update_global_totals(caller, old_settler_balance, new_settler_balance);

            // Update group totals
            self._update_group_totals_after_expense_change(group_id);

            self
                .emit(
                    Event::BalanceSettled(
                        BalanceSettled { group_id, user: caller, amount: debt_amount },
                    ),
                );

            debt_amount
        }

        // Check if everyone in group has zero balance
        fn is_group_settled(self: @ContractState, group_id: u256) -> bool {
            let members = self._get_group_members(group_id);

            for member in members {
                let balance = self.get_user_balance(*member, group_id);
                if !balance.is_zero() {
                    return false; // Someone still owes or is owed money
                }
            }

            true
        }

        fn close_group(ref self: ContractState, group_id: u256) {
            let caller = get_caller_address();
            let mut group = self.groups.entry(group_id).read();

            assert(group.created_at != 0, 'Group does not exist');
            assert(caller == group.creator, 'Only creator can close group');
            assert(group.status == GroupStatus::Open.into(), 'Group already closed');
            assert(self.is_group_settled(group_id), 'Group must be settled first');

            group.status = GroupStatus::Closed.into();
            self.groups.entry(group_id).write(group);
        }

        fn get_group(self: @ContractState, group_id: u256) -> Group {
            let group = self.groups.entry(group_id).read();
            assert(group.created_at != 0, 'Group does not exist');
            group
        }

        fn register_username(ref self: ContractState, username: felt252) {
            let caller = get_caller_address();

            assert(!username.is_zero(), 'Username cannot be empty');
            assert(username != '', 'Username cannot be empty');
            assert(self.username_to_address.entry(username).read().is_zero(), 'Username taken');
            assert(self.address_to_username.entry(caller).read().is_zero(), 'Already has username');

            self.username_to_address.entry(username).write(caller);
            self.address_to_username.entry(caller).write(username);
        }

        fn get_address_by_username(self: @ContractState, username: felt252) -> ContractAddress {
            let address = self.username_to_address.entry(username).read();
            address // Returns 0 if no address for that username
        }

        fn add_member_by_username(ref self: ContractState, group_id: u256, username: felt252) {
            let member_address = self._get_address_by_username(username);
            self.add_member(group_id, member_address);
        }

        fn get_username_by_address(self: @ContractState, address: ContractAddress) -> felt252 {
            self.address_to_username.entry(address).read() // Returns 0 if no username
        }

        fn get_user_groups(self: @ContractState, user: ContractAddress) -> Span<u256> {
            let mut user_groups = array![];
            let total_groups = self.group_count.read();

            let mut i = 1;
            while i <= total_groups {
                if self.is_group_member(i, user) {
                    user_groups.append(i);
                }
                i += 1;
            }

            user_groups.span()
        }

        fn get_group_member_count(self: @ContractState, group_id: u256) -> u32 {
            let group = self.groups.entry(group_id).read();
            assert(group.created_at != 0, 'Group does not exist');
            group.total_members
        }

        // Per-expense settlement function
        fn settle_expense(ref self: ContractState, expense_id: u256) -> u256 {
            let caller = get_caller_address();
            let expense = self.expenses.entry(expense_id).read();

            assert(expense.expense_id != 0, 'Expense does not exist');

            let group = self.groups.entry(expense.group_id).read();
            assert(group.status == GroupStatus::Open.into(), 'Group is closed');
            assert(self.is_group_member(expense.group_id, caller), 'Not a group member');

            // Get caller's debt for this expense
            let debt = self._get_expense_debt_for_user(expense_id, caller);
            assert(debt.debt_id != 0, 'No debt for this expense');
            assert(!debt.is_settled, 'Debt already settled');
            assert(debt.amount > 0, 'No amount owed');

            // Check allowance and balance
            let allowance = self.token.read().allowance(caller, get_contract_address());
            assert(allowance >= debt.amount, 'Insufficient allowance');

            let user_token_balance = self.token.read().balance_of(caller);
            assert(user_token_balance >= debt.amount, 'Insufficient token balance');

            // Transfer tokens from debtor directly to expense payer
            self.token.read().transfer_from(caller, expense.payer, debt.amount);

            // Mark debt as settled
            self._settle_expense_debt(debt.debt_id);

            // Update overall user balances to reflect this settlement
            let debt_amount_i129: i129 = debt.amount.try_into().unwrap();

            // Reduce debtor's debt (increase their balance)
            let old_debtor_balance = self.user_balances.entry((caller, expense.group_id)).read();
            let new_debtor_balance = old_debtor_balance + debt_amount_i129;
            self.user_balances.entry((caller, expense.group_id)).write(new_debtor_balance);

            // Update global totals for debtor
            self._update_global_totals(caller, old_debtor_balance, new_debtor_balance);

            // Reduce payer's credit (decrease their balance)
            let old_payer_balance = self
                .user_balances
                .entry((expense.payer, expense.group_id))
                .read();
            let new_payer_balance = old_payer_balance - debt_amount_i129;
            self.user_balances.entry((expense.payer, expense.group_id)).write(new_payer_balance);

            // Update global totals for payer
            self._update_global_totals(expense.payer, old_payer_balance, new_payer_balance);

            // Update group totals
            self._update_group_totals_after_expense_change(expense.group_id);

            debt.amount
        }

        // Get all expense debts for a user in a specific group
        fn get_user_expense_debts(
            self: @ContractState, user: ContractAddress, group_id: u256,
        ) -> Span<ExpenseDebt> {
            let debt_ids = self.user_group_debts.entry((user, group_id));
            let mut debts = array![];

            let len = debt_ids.len();
            for i in 0..len {
                let debt_id = debt_ids.at(i).read();
                let debt = self.expense_debts.entry(debt_id).read();
                debts.append(debt);
            }

            debts.span()
        }

        // Get all debts for a specific expense
        fn get_expense_debts(self: @ContractState, expense_id: u256) -> Span<ExpenseDebt> {
            let debt_ids = self.expense_debt_ids.entry(expense_id);
            let mut debts = array![];

            let len = debt_ids.len();
            for i in 0..len {
                let debt_id = debt_ids.at(i).read();
                let debt = self.expense_debts.entry(debt_id).read();
                debts.append(debt);
            }

            debts.span()
        }

        // Get specific expense debt by ID
        fn get_expense_debt(self: @ContractState, debt_id: u256) -> ExpenseDebt {
            let debt = self.expense_debts.entry(debt_id).read();
            assert(debt.debt_id != 0, 'Debt does not exist');
            debt
        }

        // Check if a specific expense has been settled by a user
        fn is_expense_settled_by_user(
            self: @ContractState, expense_id: u256, user: ContractAddress,
        ) -> bool {
            let debt = self._get_expense_debt_for_user(expense_id, user);
            if debt.debt_id == 0 {
                return true; // No debt means settled (or user was the payer)
            }
            debt.is_settled
        }

        // Get the debt amount a user owes for a specific expense
        fn get_user_debt_for_expense(
            self: @ContractState, user: ContractAddress, expense_id: u256,
        ) -> u256 {
            let debt = self._get_expense_debt_for_user(expense_id, user);
            if debt.is_settled || debt.debt_id == 0 {
                0
            } else {
                debt.amount
            }
        }

        fn get_user_total_debt(self: @ContractState, user: ContractAddress) -> u256 {
            self.user_total_debt.entry(user).read()
        }

        fn get_user_total_credit(self: @ContractState, user: ContractAddress) -> u256 {
            self.user_total_credit.entry(user).read()
        }

        fn get_user_net_balance_global(self: @ContractState, user: ContractAddress) -> i129 {
            let debt = self.user_total_debt.entry(user).read();
            let credit = self.user_total_credit.entry(user).read();

            if credit >= debt {
                let net_credit = credit - debt;
                net_credit.try_into().unwrap()
            } else {
                let net_debt = debt - credit;
                let net_debt_i129: i129 = net_debt.try_into().unwrap();
                -net_debt_i129
            }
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

        fn _update_balances_after_expense(
            ref self: ContractState, group_id: u256, expense_amount: u256, payer: ContractAddress,
        ) {
            let members = self._get_group_members(group_id);
            let member_count: u128 = members.len().into();

            // Convert to USDC wei
            let scaled_amount: u128 = expense_amount.try_into().unwrap()
                * USDC_SCALE.into()
                / 100_u128;
            let total_amount: i129 = scaled_amount.into();
            let split_amount: i129 = (scaled_amount / member_count).into();
            let remainder = scaled_amount % member_count;

            // Update balances for each member AND track global changes
            for member in members {
                let old_balance = self.user_balances.entry((*member, group_id)).read();

                let new_balance = if *member == payer {
                    // Payer gets credited for everyone else's share
                    old_balance + total_amount - split_amount
                } else {
                    // Other members owe their split
                    old_balance - split_amount
                };

                // Update local balance
                self.user_balances.entry((*member, group_id)).write(new_balance);

                // Update global totals
                self._update_global_totals(*member, old_balance, new_balance);
            }

            // Handle remainder for payer
            if remainder > 0 {
                let old_payer_balance = self.user_balances.entry((payer, group_id)).read();
                let remainder_amount: i129 = remainder.into();
                let new_payer_balance = old_payer_balance + remainder_amount;

                self.user_balances.entry((payer, group_id)).write(new_payer_balance);

                // Update global totals for remainder
                self._update_global_totals(payer, old_payer_balance, new_payer_balance);
            }

            // Update group totals
            self._update_group_totals_after_expense_change(group_id);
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

        // fn _distribute_to_all_creditors(
        //     ref self: ContractState,
        //     group: Group,
        //     settler: ContractAddress,
        //     settlement_amount: u256,
        //     total_owed: u256,
        // ) -> Span<ContractAddress> {
        //     let group_id = group.group_id;
        //     let members = self._get_group_members(group_id);
        //     let mut total_distributed: u256 = 0;
        //     let mut creditor_count = 0;

        //     // count creditors
        //     for member in members {
        //         let balance = self.user_balances.entry((*member, group_id)).read();
        //         if balance > 0 {
        //             creditor_count += 1;
        //         }
        //     }

        //     let mut current_creditor = 0;

        //     // distribute
        //     for member in members {
        //         let balance = self.user_balances.entry((*member, group_id)).read();
        //         if balance > 0 {
        //             current_creditor += 1;
        //             let amount_owed: felt252 = balance.into();

        //             let creditor_share = if current_creditor == creditor_count {
        //                 // Give remainder to last creditor
        //                 settlement_amount - total_distributed
        //             } else {
        //                 (amount_owed.into() * settlement_amount) / total_owed
        //             };

        //             if creditor_share > 0 {
        //                 // Transfer from settler to creditor
        //                 self.token.read().transfer_from(settler, *member, creditor_share);

        //                 // Update creditor's balance
        //                 let creditor_share_felt: felt252 = creditor_share.try_into().unwrap();
        //                 let new_balance = balance - creditor_share_felt.try_into().unwrap();
        //                 self.user_balances.entry((*member, group_id)).write(new_balance);

        //                 total_distributed += creditor_share;
        //             }
        //         }
        //     }

        //     members
        // }

        // fn _update_group_after_settlement(
        //     ref self: ContractState,
        //     group: Group,
        //     settled_amount: u256,
        //     members: Span<ContractAddress>,
        // ) {
        //     // Recalculate totals
        //     let mut new_total_owed: u256 = 0;
        //     let mut new_creditor_count: u32 = 0;
        //     let mut group_copy = group.clone();

        //     for member in members {
        //         let balance = self.user_balances.entry((*member, group.group_id)).read();
        //         if balance > 0 {
        //             let bal_felt: felt252 = balance.into();
        //             new_total_owed += bal_felt.into();
        //             new_creditor_count += 1;
        //         }
        //     }

        //     group_copy.total_owed = new_total_owed;
        //     group_copy.creditor_count = new_creditor_count;
        //     self.groups.entry(group.group_id).write(group_copy);
        // }

        fn _get_address_by_username(self: @ContractState, username: felt252) -> ContractAddress {
            let address = self.username_to_address.entry(username).read();
            assert(!address.is_zero(), 'Username not found');
            address
        }

        fn _update_group_totals_after_expense_change(ref self: ContractState, group_id: u256) {
            let members = self._get_group_members(group_id);
            let mut new_total_owed: u256 = 0;
            let mut new_creditor_count: u32 = 0;

            // Recalculate totals based on current balances
            for member in members {
                let balance = self.user_balances.entry((*member, group_id)).read();

                // Only count positive balances (people owed money)
                if balance.is_positive() {
                    let amount_owed: u256 = balance.try_into().unwrap();
                    new_total_owed += amount_owed;
                    new_creditor_count += 1;
                }
            }

            // Update group
            let mut group = self.groups.entry(group_id).read();
            group.total_owed = new_total_owed;
            group.creditor_count = new_creditor_count;
            self.groups.entry(group_id).write(group);
        }

        fn _distribute_settlement_to_creditors(
            ref self: ContractState,
            group: Group,
            settler: ContractAddress,
            settlement_amount: u256,
        ) {
            let group_id = group.group_id;
            let members = self._get_group_members(group_id);
            let total_owed = group.total_owed;
            let mut total_distributed: u256 = 0;
            let mut creditor_count = 0;

            // Count creditors first
            for member in members {
                let balance = self.user_balances.entry((*member, group_id)).read();
                if balance.is_positive() {
                    creditor_count += 1;
                }
            }

            let mut current_creditor = 0;

            // Distribute to each creditor proportionally
            for member in members {
                let old_balance = self.user_balances.entry((*member, group_id)).read();

                if old_balance.is_positive() {
                    current_creditor += 1;
                    let amount_owed: u256 = old_balance.try_into().unwrap();

                    let creditor_share = if current_creditor == creditor_count {
                        // Give remainder to last creditor to avoid rounding issues
                        settlement_amount - total_distributed
                    } else {
                        (amount_owed * settlement_amount) / total_owed
                    };

                    if creditor_share > 0 {
                        // Transfer tokens from settler to creditor
                        self.token.read().transfer_from(settler, *member, creditor_share);

                        // Update creditor's balance (reduce amount owed to them)
                        let creditor_share_i129: i129 = creditor_share.try_into().unwrap();
                        let new_balance = old_balance - creditor_share_i129;
                        self.user_balances.entry((*member, group_id)).write(new_balance);

                        // Update global totals for creditor balance change
                        self._update_global_totals(*member, old_balance, new_balance);

                        total_distributed += creditor_share;
                    }
                }
            }
        }

        fn _get_debt_id(self: @ContractState) -> u256 {
            self.debt_counter.read() + 1
        }

        fn _create_expense_debts(
            ref self: ContractState,
            expense_id: u256,
            group_id: u256,
            amount: u256,
            payer: ContractAddress,
        ) {
            let members = self._get_group_members(group_id);
            let member_count: u128 = members.len().into();

            // Convert to USDC wei (same logic as balance calculation)
            let scaled_amount: u128 = amount.try_into().unwrap() * USDC_SCALE.into() / 100_u128;
            let split_amount: u128 = scaled_amount / member_count;

            // Create debt for each member (except payer)
            for member in members {
                if *member != payer {
                    let debt_id = self._get_debt_id();

                    let expense_debt = ExpenseDebt {
                        debt_id,
                        group_id,
                        expense_id,
                        debtor: *member,
                        amount: split_amount.into(),
                        is_settled: false,
                        settled_at: 0,
                    };

                    // Store the debt
                    self.expense_debts.entry(debt_id).write(expense_debt);

                    // Update reference mappings
                    self.user_group_debts.entry((*member, group_id)).push(debt_id);
                    self.expense_debt_ids.entry(expense_id).push(debt_id);

                    // Update debt counter
                    self.debt_counter.write(debt_id);

                    // Emit event
                    self
                        .emit(
                            Event::ExpenseDebtCreated(
                                ExpenseDebtCreated {
                                    debt_id,
                                    expense_id,
                                    debtor: *member,
                                    group_id,
                                    amount: split_amount.into(),
                                },
                            ),
                        );
                }
            }
        }

        fn _settle_expense_debt(ref self: ContractState, debt_id: u256) -> ExpenseDebt {
            let mut debt = self.expense_debts.entry(debt_id).read();
            assert(debt.debt_id != 0, 'Debt does not exist');
            assert(!debt.is_settled, 'Debt already settled');

            // Mark as settled
            debt.is_settled = true;
            debt.settled_at = get_block_timestamp();

            // Update storage
            self.expense_debts.entry(debt_id).write(debt.clone());

            // Emit event
            self
                .emit(
                    Event::ExpenseDebtSettled(
                        ExpenseDebtSettled {
                            debt_id,
                            expense_id: debt.expense_id,
                            debtor: debt.debtor,
                            group_id: debt.group_id,
                            amount: debt.amount,
                            settled_at: debt.settled_at,
                        },
                    ),
                );

            debt
        }

        fn _get_expense_debt_for_user(
            self: @ContractState, expense_id: u256, user: ContractAddress,
        ) -> ExpenseDebt {
            let debt_ids = self.expense_debt_ids.entry(expense_id);
            let len = debt_ids.len();

            for i in 0..len {
                let debt_id = debt_ids.at(i).read();
                let debt = self.expense_debts.entry(debt_id).read();
                if debt.debtor == user {
                    return debt;
                }
            }

            // Return empty debt if not found
            ExpenseDebt {
                debt_id: 0,
                group_id: 0,
                expense_id: 0,
                debtor: user,
                amount: 0,
                is_settled: false,
                settled_at: 0,
            }
        }

        fn _settle_all_user_expense_debts(
            ref self: ContractState, user: ContractAddress, group_id: u256,
        ) {
            let debt_ids = self.user_group_debts.entry((user, group_id));
            let len = debt_ids.len();

            for i in 0..len {
                let debt_id = debt_ids.at(i).read();
                let mut debt = self.expense_debts.entry(debt_id).read();

                // Only settle if not already settled
                if !debt.is_settled {
                    debt.is_settled = true;
                    debt.settled_at = get_block_timestamp();

                    // Update storage
                    self.expense_debts.entry(debt_id).write(debt.clone());

                    // Emit event
                    self
                        .emit(
                            Event::ExpenseDebtSettled(
                                ExpenseDebtSettled {
                                    debt_id,
                                    expense_id: debt.expense_id,
                                    debtor: debt.debtor,
                                    group_id: debt.group_id,
                                    amount: debt.amount,
                                    settled_at: debt.settled_at,
                                },
                            ),
                        );
                }
            }
        }

        fn _update_global_totals(
            ref self: ContractState, user: ContractAddress, old_balance: i129, new_balance: i129,
        ) {
            let mut user_debt = self.user_total_debt.entry(user).read();
            let mut user_credit = self.user_total_credit.entry(user).read();

            // Remove old balance from totals
            if old_balance.is_negative() {
                let old_debt: u256 = (-old_balance).try_into().unwrap();
                user_debt -= old_debt;
            } else if old_balance.is_positive() {
                let old_credit: u256 = old_balance.try_into().unwrap();
                user_credit -= old_credit;
            }

            // Add new balance to totals
            if new_balance.is_negative() {
                let new_debt: u256 = (-new_balance).try_into().unwrap();
                user_debt += new_debt;
            } else if new_balance.is_positive() {
                let new_credit: u256 = new_balance.try_into().unwrap();
                user_credit += new_credit;
            }

            // Update storage
            self.user_total_debt.entry(user).write(user_debt);
            self.user_total_credit.entry(user).write(user_credit);
        }
    }
}
