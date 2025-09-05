use broke_together::interface::{IBrokeTogetherDispatcher, IBrokeTogetherDispatcherTrait};
use broke_together::types::GroupStatus;
use openzeppelin_token::erc20::interface::{IERC20Dispatcher, IERC20DispatcherTrait};
use snforge_std::{start_cheat_caller_address, stop_cheat_caller_address};
use starknet::ContractAddress;
use super::test_utils::{CREATOR, EMOJI, MEMBER_1, MEMBER_2, NON_CREATOR, __setup__, usd_to_cents};

#[test]
#[should_panic(expected: ('Group name cannot be empty',))]
fn test_create_group_invalid_name() {
    let (dispatcher, contract_address, _) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    dispatcher.create_group('', EMOJI());
    stop_cheat_caller_address(contract_address);
}

#[test]
fn test_create_group_success() {
    let (dispatcher, contract_address, _) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Lagos Beach Trip', EMOJI());
    stop_cheat_caller_address(contract_address);

    assert(group_id == 1, 'Group ID should be 1');

    // Verify creator is automatically added as member
    assert(dispatcher.is_group_member(group_id, CREATOR()), 'Creator should be member');

    // Verify group members list contains creator
    let members = dispatcher.get_group_members(group_id);
    assert(members.len() == 1, 'Should have 1 member');
    assert(*members.at(0) == CREATOR(), 'First member should be creator');
}

#[test]
fn test_create_multiple_groups() {
    let (dispatcher, contract_address, _) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    let group_id_1 = dispatcher.create_group('Trip 1', EMOJI());
    let group_id_2 = dispatcher.create_group('Trip 2', EMOJI());
    stop_cheat_caller_address(contract_address);

    assert(group_id_1 == 1, 'First group ID should be 1');
    assert(group_id_2 == 2, 'Second group ID should be 2');
}

// ADD MEMBER TESTS

#[test]
fn test_add_member_success() {
    let (dispatcher, contract_address, _) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Lagos Beach Trip', EMOJI());

    dispatcher.add_member(group_id, MEMBER_1());
    dispatcher.add_member(group_id, MEMBER_2());
    stop_cheat_caller_address(contract_address);

    // Verify members were added
    assert(dispatcher.is_group_member(group_id, MEMBER_1()), 'Member 1 should be added');
    assert(dispatcher.is_group_member(group_id, MEMBER_2()), 'Member 2 should be added');

    // Verify total member count
    let members_count = dispatcher.get_group(group_id).total_members;
    let total_members = dispatcher.get_group_member_count(group_id);
    let members = dispatcher.get_group_members(group_id);
    assert(members.len() == 3, 'Should have 3 members total'); // creator + 2 added
    assert(members_count == 3, 'wrong members count');
    assert(total_members == 3, 'wrong total_members count');
}

#[test]
#[should_panic(expected: ('Only creator can add members',))]
fn test_add_member_non_creator() {
    let (dispatcher, contract_address, _) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Lagos Beach Trip', EMOJI());
    stop_cheat_caller_address(contract_address);

    // Try to add member as non-creator
    start_cheat_caller_address(contract_address, NON_CREATOR());
    dispatcher.add_member(group_id, MEMBER_1());
    stop_cheat_caller_address(contract_address);
}

#[test]
#[should_panic(expected: ('Member address cannot be zero',))]
fn test_add_member_zero_address() {
    let (dispatcher, contract_address, _) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Lagos Beach Trip', EMOJI());

    let zero_address: ContractAddress = 0.try_into().unwrap();
    dispatcher.add_member(group_id, zero_address);
    stop_cheat_caller_address(contract_address);
}

#[test]
#[should_panic(expected: ('Already a member',))]
fn test_add_duplicate_member() {
    let (dispatcher, contract_address, _) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Lagos Beach Trip', EMOJI());

    dispatcher.add_member(group_id, MEMBER_1());
    dispatcher.add_member(group_id, MEMBER_1()); // Add same member again
    stop_cheat_caller_address(contract_address);
}

// IS GROUP MEMBER TESTS

#[test]
fn test_is_group_member_true() {
    let (dispatcher, contract_address, _) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Lagos Beach Trip', EMOJI());
    dispatcher.add_member(group_id, MEMBER_1());
    stop_cheat_caller_address(contract_address);

    assert(dispatcher.is_group_member(group_id, CREATOR()), 'Creator should be member');
    assert(dispatcher.is_group_member(group_id, MEMBER_1()), 'Member 1 should be member');
}

#[test]
fn test_is_group_member_false() {
    let (dispatcher, contract_address, _) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Lagos Beach Trip', EMOJI());
    stop_cheat_caller_address(contract_address);

    assert(!dispatcher.is_group_member(group_id, MEMBER_1()), 'Member 1 should not be member');
    assert!(
        !dispatcher.is_group_member(group_id, NON_CREATOR()), "Non-creator should not be member",
    );
}

#[test]
fn test_is_group_member_nonexistent_group() {
    let (dispatcher, _contract_address, _) = __setup__();

    // Test with group that doesn't exist
    assert!(
        !dispatcher.is_group_member(999, CREATOR()), "Should return false for nonexistent group",
    );
}

// GET GROUP MEMBERS TESTS

#[test]
fn test_get_group_members_empty_group() {
    let (dispatcher, contract_address, _) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Lagos Beach Trip', EMOJI());
    stop_cheat_caller_address(contract_address);

    let members = dispatcher.get_group_members(group_id);
    assert(members.len() == 1, 'Should have 1 member (creator)');
    assert(*members.at(0) == CREATOR(), 'Should be creator');
}

#[test]
fn test_get_group_members_multiple() {
    let (dispatcher, contract_address, _) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Lagos Beach Trip', EMOJI());
    dispatcher.add_member(group_id, MEMBER_1());
    dispatcher.add_member(group_id, MEMBER_2());
    stop_cheat_caller_address(contract_address);

    let members = dispatcher.get_group_members(group_id);
    assert(members.len() == 3, 'Should have 3 members');

    // Verify all members are present (order might matter)
    let mut found_creator = false;
    let mut found_member1 = false;
    let mut found_member2 = false;

    let mut i = 0;
    while i < members.len() {
        let member = *members.at(i);
        if member == CREATOR() {
            found_creator = true;
        } else if member == MEMBER_1() {
            found_member1 = true;
        } else if member == MEMBER_2() {
            found_member2 = true;
        }
        i += 1;
    }

    assert(found_creator, 'Creator should be in members');
    assert(found_member1, 'Member 1 should be in members');
    assert(found_member2, 'Member 2 should be in members');
}

#[test]
fn test_get_group_members_nonexistent_group() {
    let (dispatcher, _contract_address, _) = __setup__();

    let members = dispatcher.get_group_members(999);
    assert!(members.len() == 0, "Nonexistent group should have no members");
}

// EDGE CASE TESTS

#[test]
#[should_panic(expected: ('Already a member',))]
fn test_creator_adds_self_again() {
    let (dispatcher, contract_address, _) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Lagos Beach Trip', EMOJI());

    // Try to add creator again (already added automatically)
    dispatcher.add_member(group_id, CREATOR());
    stop_cheat_caller_address(contract_address);
}

// ADD EXPENSE TESTS

#[test]
fn test_add_expense_success() {
    let (dispatcher, contract_address, _) = __setup__();

    // Create group and add members
    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Lagos Beach Trip', EMOJI());
    dispatcher.add_member(group_id, MEMBER_1());
    dispatcher.add_member(group_id, MEMBER_2());

    // Add expense - Tolu pays $40.00 for Airbnb
    let expense_id = dispatcher.add_expense(group_id, usd_to_cents(40), "Airbnb for 2 nights");
    stop_cheat_caller_address(contract_address);

    assert(expense_id == 1, 'Expense ID should be 1');

    // Verify expense was stored correctly
    let expense = dispatcher.get_expense(expense_id);
    assert(expense.group_id == group_id, 'Wrong group ID');
    assert(expense.payer == CREATOR(), 'Wrong payer');
    assert(expense.amount == usd_to_cents(40), 'Wrong amount');
}

#[test]
#[should_panic(expected: ('Not a group member',))]
fn test_add_expense_non_member() {
    let (dispatcher, contract_address, _) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Lagos Beach Trip', EMOJI());
    stop_cheat_caller_address(contract_address);

    // Try to add expense as non-member
    start_cheat_caller_address(contract_address, NON_CREATOR());
    dispatcher.add_expense(group_id, usd_to_cents(25), "Unauthorized expense");
    stop_cheat_caller_address(contract_address);
}

#[test]
#[should_panic(expected: ('Amount cannot be Zero',))]
fn test_add_expense_zero_amount() {
    let (dispatcher, contract_address, _) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Lagos Beach Trip', EMOJI());
    dispatcher.add_expense(group_id, 0, "Zero amount expense");
    stop_cheat_caller_address(contract_address);
}

#[test]
#[should_panic(expected: ('Description cannot be empty',))]
fn test_add_expense_empty_description() {
    let (dispatcher, contract_address, _) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Lagos Beach Trip', EMOJI());
    dispatcher.add_expense(group_id, usd_to_cents(25), ""); // Empty description
    stop_cheat_caller_address(contract_address);
}

// BALANCE CALCULATION TESTS

#[test]
fn test_balance_calculation_simple() {
    let (dispatcher, contract_address, _) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Lagos Beach Trip', EMOJI());
    dispatcher.add_member(group_id, MEMBER_1());

    // CREATOR pays $20, split between 2 people = $10 each
    dispatcher.add_expense(group_id, usd_to_cents(20), "Uber rides");
    stop_cheat_caller_address(contract_address);

    // CREATOR should be owed $10 (paid $20, owes $10)
    let creator_balance = dispatcher.get_user_balance(CREATOR(), group_id);
    let member1_balance = dispatcher.get_user_balance(MEMBER_1(), group_id);

    // Expected: CREATOR = +$10, MEMBER_1 = -$10 (in USDC wei)
    let expected_creator = 10_000_000_i128; // +$10 in USDC wei
    let expected_member1 = -10_000_000_i128; // -$10 in USDC wei

    assert(creator_balance == expected_creator, 'Creator balance wrong');
    assert(member1_balance == expected_member1, 'Member1 balance wrong');
}


// QUERY FUNCTION TESTS

#[test]
fn test_get_group_expenses() {
    let (dispatcher, contract_address, _) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Lagos Beach Trip', EMOJI());

    dispatcher.add_expense(group_id, usd_to_cents(40), "Airbnb");
    dispatcher.add_expense(group_id, usd_to_cents(20), "Uber");
    stop_cheat_caller_address(contract_address);

    let expenses = dispatcher.get_group_expenses(group_id);
    assert(expenses.len() == 2, 'Should have 2 expenses');

    // Verify first expense
    let expense1 = expenses.at(0);
    assert(*expense1.amount == usd_to_cents(40), 'Wrong amount for expense 1');
}

#[test]
fn test_get_balance_caller_convenience() {
    let (dispatcher, contract_address, _) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Lagos Beach Trip', EMOJI());
    dispatcher.add_member(group_id, MEMBER_1());
    dispatcher.add_expense(group_id, usd_to_cents(20), "Test expense");

    // Test convenience function
    let balance_via_get_balance = dispatcher.get_balance(group_id);
    let balance_via_get_user_balance = dispatcher.get_user_balance(CREATOR(), group_id);

    assert(
        balance_via_get_balance == balance_via_get_user_balance, 'Balance functions should match',
    );
    stop_cheat_caller_address(contract_address);
}

// SETTLEMENT FUNCTION TESTS

#[test]
fn test_settle_balance_success() {
    let (dispatcher, contract_address, erc20_dispatcher) = __setup__();

    // Create group with 2 members
    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Lagos Beach Trip', EMOJI());
    dispatcher.add_member(group_id, MEMBER_1());

    // CREATOR pays $20, so MEMBER_1 owes $10
    dispatcher.add_expense(group_id, 2000, "Test expense"); // $20.00 in cents
    stop_cheat_caller_address(contract_address);

    // Check initial balances
    let creator_balance = dispatcher.get_user_balance(CREATOR(), group_id);
    let member1_balance = dispatcher.get_user_balance(MEMBER_1(), group_id);

    assert(creator_balance > 0, 'Creator should be owed money');
    assert(member1_balance < 0, 'Member1 should owe money');

    // MEMBER_1 settles their balance
    start_cheat_caller_address(contract_address, MEMBER_1());

    // First approve contract to spend MEMBER_1's USDC
    let debt_amount: felt252 = (-member1_balance).try_into().unwrap();
    start_cheat_caller_address(erc20_dispatcher.contract_address, MEMBER_1());
    erc20_dispatcher.approve(contract_address, debt_amount.into());
    stop_cheat_caller_address(erc20_dispatcher.contract_address);

    start_cheat_caller_address(contract_address, MEMBER_1());
    let settled_amount = dispatcher.settle_balance(group_id);
    stop_cheat_caller_address(contract_address);

    // Verify MEMBER_1's balance is now zero
    let new_member1_balance = dispatcher.get_user_balance(MEMBER_1(), group_id);
    assert(new_member1_balance == 0, 'Member1 balance should be zero');

    // Verify settled amount matches debt
    assert!(settled_amount == debt_amount.into(), "Settled amount should match debt");
}

#[test]
#[should_panic(expected: ('No balance to settle',))]
fn test_settle_balance_no_debt() {
    let (dispatcher, contract_address, _) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Lagos Beach Trip', EMOJI());
    dispatcher.add_member(group_id, MEMBER_1());

    // Add expense so CREATOR is owed money, not owing
    dispatcher.add_expense(group_id, 2000, "Test expense");

    // CREATOR tries to settle but has positive balance (is owed money)
    dispatcher.settle_balance(group_id);
    stop_cheat_caller_address(contract_address);
}

#[test]
fn test_is_group_settled_false() {
    let (dispatcher, contract_address, _) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Lagos Beach Trip', EMOJI());
    dispatcher.add_member(group_id, MEMBER_1());
    dispatcher.add_expense(group_id, 2000, "Test expense");
    stop_cheat_caller_address(contract_address);

    // Group should not be settled (balances are not zero)
    assert(!dispatcher.is_group_settled(group_id), 'Group should not be settled');
}

#[test]
fn test_is_group_settled_true() {
    let (dispatcher, contract_address, erc20_dispatcher) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Lagos Beach Trip', EMOJI());
    dispatcher.add_member(group_id, MEMBER_1());
    dispatcher.add_expense(group_id, 2000, "Test expense");
    stop_cheat_caller_address(contract_address);

    // Complete settlement process
    let member1_balance = dispatcher.get_user_balance(MEMBER_1(), group_id);
    let debt_amount: felt252 = (-member1_balance).try_into().unwrap();

    // MEMBER_1 settles
    start_cheat_caller_address(erc20_dispatcher.contract_address, MEMBER_1());
    erc20_dispatcher.approve(contract_address, debt_amount.into());
    stop_cheat_caller_address(erc20_dispatcher.contract_address);

    start_cheat_caller_address(contract_address, MEMBER_1());
    dispatcher.settle_balance(group_id);
    stop_cheat_caller_address(contract_address);

    // // CREATOR withdraws //TODO
    // start_cheat_caller_address(contract_address, CREATOR());
    // dispatcher.withdraw_balance(group_id);
    // stop_cheat_caller_address(contract_address);

    // Now group should be settled
    assert(dispatcher.is_group_settled(group_id), 'Group should be settled');
}


#[test]
#[should_panic(expected: ('No balance to settle',))]
fn test_settle_zero_balance() {
    let (dispatcher, contract_address, _) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Test Group', EMOJI());

    // Don't add any expenses, so everyone has zero balance
    dispatcher.settle_balance(group_id);
}

#[test]
#[should_panic(expected: ('No balance to settle',))]
fn test_settle_when_no_creditors() {
    let (dispatcher, contract_address, erc20_dispatcher) = __setup__();

    // Create scenario where everyone has zero or negative balances
    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('No Creditors Test', EMOJI());
    dispatcher.add_member(group_id, MEMBER_1());

    // Both pay equal amounts, so both have zero balance
    dispatcher.add_expense(group_id, 1000, "Equal expense 1");
    stop_cheat_caller_address(contract_address);

    start_cheat_caller_address(contract_address, MEMBER_1());
    dispatcher.add_expense(group_id, 1000, "Equal expense 2");

    // Now both have zero balance, no one to pay
    // Th when MEMBER_1 tries to settle
    dispatcher.settle_balance(group_id);
    stop_cheat_caller_address(contract_address);
}


#[test]
#[should_panic(expected: ('No balance to settle',))]
fn test_settle_after_group_already_settled() {
    let (dispatcher, contract_address, erc20_dispatcher) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Already Settled Test', EMOJI());
    dispatcher.add_member(group_id, MEMBER_1());

    // Create equal expenses so everyone has zero balance
    dispatcher.add_expense(group_id, 1000, "Equal expense 1");
    stop_cheat_caller_address(contract_address);

    start_cheat_caller_address(contract_address, MEMBER_1());
    dispatcher.add_expense(group_id, 1000, "Equal expense 2");

    // Now everyone has zero balance (group is settled)
    assert(dispatcher.is_group_settled(group_id), 'Group should be settled');

    // Try to settle when balance is already zero
    dispatcher.settle_balance(group_id);
    stop_cheat_caller_address(contract_address);
}


#[test]
fn test_close_group_success() {
    let (dispatcher, contract_address, _) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Test Group', EMOJI());

    // Group should be open initially
    let group = dispatcher.get_group(group_id);
    assert(group.status == GroupStatus::Open.into(), 'Group should be open initially');

    // Close the group (no expenses means already settled)
    dispatcher.close_group(group_id);

    // Verify group is closed
    let closed_group = dispatcher.get_group(group_id);
    assert(closed_group.status == GroupStatus::Closed.into(), 'Group should be closed');
    stop_cheat_caller_address(contract_address);
}

#[test]
#[should_panic(expected: ('Only creator can close group',))]
fn test_close_group_non_creator() {
    let (dispatcher, contract_address, _) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Test Group', EMOJI());
    stop_cheat_caller_address(contract_address);

    // Try to close group as non-creator
    start_cheat_caller_address(contract_address, NON_CREATOR());
    dispatcher.close_group(group_id);
    stop_cheat_caller_address(contract_address);
}

#[test]
#[should_panic(expected: ('Group does not exist',))]
fn test_close_nonexistent_group() {
    let (dispatcher, contract_address, _) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    dispatcher.close_group(999); // Non-existent group
    stop_cheat_caller_address(contract_address);
}

#[test]
#[should_panic(expected: ('Group already closed',))]
fn test_close_already_closed_group() {
    let (dispatcher, contract_address, _) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Test Group', EMOJI());

    // Close the group first time
    dispatcher.close_group(group_id);

    // Try to close again
    dispatcher.close_group(group_id);
    stop_cheat_caller_address(contract_address);
}

#[test]
#[should_panic(expected: ('Group must be settled first',))]
fn test_close_group_with_unsettled_balances() {
    let (dispatcher, contract_address, _) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Unsettled Group', EMOJI());
    dispatcher.add_member(group_id, MEMBER_1());

    // Add expense to create unsettled balances
    dispatcher.add_expense(group_id, usd_to_cents(20), "Unsettled expense");

    // Verify group is not settled
    assert(!dispatcher.is_group_settled(group_id), 'Group should not be settled');

    // Try to close unsettled group
    dispatcher.close_group(group_id);
    stop_cheat_caller_address(contract_address);
}

#[test]
fn test_get_group_function() {
    let (dispatcher, contract_address, _) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Get Group Test', EMOJI());

    let group = dispatcher.get_group(group_id);
    assert(group.group_id == group_id, 'Wrong group ID');
    assert(group.name == 'Get Group Test', 'Wrong group name');
    assert(group.creator == CREATOR(), 'Wrong creator');
    assert(group.status == GroupStatus::Open.into(), 'Should be open');
    assert(group.total_expenses == 0, 'Should have no expenses');
    assert(group.total_owed == 0, 'Should have no debt');
    assert(group.creditor_count == 0, 'Should have no creditors');
    stop_cheat_caller_address(contract_address);
}

#[test]
#[should_panic(expected: ('Group does not exist',))]
fn test_get_nonexistent_group() {
    let (dispatcher, _contract_address, _) = __setup__();

    dispatcher.get_group(999);
}

#[test]
fn test_get_user_groups_empty() {
    let (dispatcher, _contract_address, _) = __setup__();

    // User not in any groups
    let user_groups = dispatcher.get_user_groups(NON_CREATOR());
    assert(user_groups.len() == 0, 'Should have no groups');
}

#[test]
fn test_get_user_groups_creator_only() {
    let (dispatcher, contract_address, _) = __setup__();

    // Creator creates a group (auto-added as member)
    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Test Group', EMOJI());
    stop_cheat_caller_address(contract_address);

    // Creator should be in 1 group
    let creator_groups = dispatcher.get_user_groups(CREATOR());
    assert(creator_groups.len() == 1, 'Creator should have 1 group');
    assert(*creator_groups.at(0) == group_id, 'Should be the created group');
}

#[test]
fn test_get_user_groups_added_member() {
    let (dispatcher, contract_address, _) = __setup__();

    // Create group and add member
    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Test Group', EMOJI());
    dispatcher.add_member(group_id, MEMBER_1());
    stop_cheat_caller_address(contract_address);

    // Member should be in 1 group
    let member_groups = dispatcher.get_user_groups(MEMBER_1());
    assert(member_groups.len() == 1, 'Member should have 1 group');
    assert(*member_groups.at(0) == group_id, 'Should be the correct group');

    // Creator should also be in 1 group
    let creator_groups = dispatcher.get_user_groups(CREATOR());
    assert(creator_groups.len() == 1, 'Creator should have 1 group');
    assert(*creator_groups.at(0) == group_id, 'Should be the same group');
}

#[test]
fn test_get_user_groups_multiple_groups() {
    let (dispatcher, contract_address, _) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());

    // Create 3 groups
    let group_id_1 = dispatcher.create_group('Group 1', EMOJI());
    let group_id_2 = dispatcher.create_group('Group 2', EMOJI());
    let group_id_3 = dispatcher.create_group('Group 3', EMOJI());

    stop_cheat_caller_address(contract_address);

    // Creator should be in all 3 groups
    let creator_groups = dispatcher.get_user_groups(CREATOR());
    assert(creator_groups.len() == 3, 'Creator should have 3 groups');

    // Verify all group IDs are present
    let mut found_group_1 = false;
    let mut found_group_2 = false;
    let mut found_group_3 = false;

    let mut i = 0;
    while i < creator_groups.len() {
        let group_id = *creator_groups.at(i);
        if group_id == group_id_1 {
            found_group_1 = true;
        } else if group_id == group_id_2 {
            found_group_2 = true;
        } else if group_id == group_id_3 {
            found_group_3 = true;
        }
        i += 1;
    }

    assert(found_group_1, 'Should find group 1');
    assert(found_group_2, 'Should find group 2');
    assert(found_group_3, 'Should find group 3');
}

