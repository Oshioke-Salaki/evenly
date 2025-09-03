use broke_together::interface::{IBrokeTogetherDispatcher, IBrokeTogetherDispatcherTrait};
use openzeppelin_token::erc20::interface::{IERC20Dispatcher, IERC20DispatcherTrait};
use snforge_std::{start_cheat_caller_address, stop_cheat_caller_address};
use starknet::ContractAddress;
use super::test_utils::{CREATOR, MEMBER_1, MEMBER_2, NON_CREATOR, __setup__, usd_to_cents};

// ============== CREATE GROUP TESTS ==============

#[test]
#[should_panic(expected: ('Group name cannot be empty',))]
fn test_create_group_invalid_name() {
    let (dispatcher, contract_address, _) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    dispatcher.create_group('');
    stop_cheat_caller_address(contract_address);
}

#[test]
fn test_create_group_success() {
    let (dispatcher, contract_address, _) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Lagos Beach Trip');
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
    let group_id_1 = dispatcher.create_group('Trip 1');
    let group_id_2 = dispatcher.create_group('Trip 2');
    stop_cheat_caller_address(contract_address);

    assert(group_id_1 == 1, 'First group ID should be 1');
    assert(group_id_2 == 2, 'Second group ID should be 2');
}

// ============== ADD MEMBER TESTS ==============

#[test]
fn test_add_member_success() {
    let (dispatcher, contract_address, _) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Lagos Beach Trip');

    dispatcher.add_member(group_id, MEMBER_1());
    dispatcher.add_member(group_id, MEMBER_2());
    stop_cheat_caller_address(contract_address);

    // Verify members were added
    assert(dispatcher.is_group_member(group_id, MEMBER_1()), 'Member 1 should be added');
    assert(dispatcher.is_group_member(group_id, MEMBER_2()), 'Member 2 should be added');

    // Verify total member count
    let members = dispatcher.get_group_members(group_id);
    assert(members.len() == 3, 'Should have 3 members total'); // creator + 2 added
}

#[test]
#[should_panic(expected: ('Only creator can add members',))]
fn test_add_member_non_creator() {
    let (dispatcher, contract_address, _) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Lagos Beach Trip');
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
    let group_id = dispatcher.create_group('Lagos Beach Trip');

    let zero_address: ContractAddress = 0.try_into().unwrap();
    dispatcher.add_member(group_id, zero_address);
    stop_cheat_caller_address(contract_address);
}

#[test]
#[should_panic(expected: ('Already a member',))]
fn test_add_duplicate_member() {
    let (dispatcher, contract_address, _) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Lagos Beach Trip');

    dispatcher.add_member(group_id, MEMBER_1());
    dispatcher.add_member(group_id, MEMBER_1()); // Add same member again
    stop_cheat_caller_address(contract_address);
}

// ============== IS GROUP MEMBER TESTS ==============

#[test]
fn test_is_group_member_true() {
    let (dispatcher, contract_address, _) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Lagos Beach Trip');
    dispatcher.add_member(group_id, MEMBER_1());
    stop_cheat_caller_address(contract_address);

    assert(dispatcher.is_group_member(group_id, CREATOR()), 'Creator should be member');
    assert(dispatcher.is_group_member(group_id, MEMBER_1()), 'Member 1 should be member');
}

#[test]
fn test_is_group_member_false() {
    let (dispatcher, contract_address, _) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Lagos Beach Trip');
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

// ============== GET GROUP MEMBERS TESTS ==============

#[test]
fn test_get_group_members_empty_group() {
    let (dispatcher, contract_address, _) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Lagos Beach Trip');
    stop_cheat_caller_address(contract_address);

    let members = dispatcher.get_group_members(group_id);
    assert(members.len() == 1, 'Should have 1 member (creator)');
    assert(*members.at(0) == CREATOR(), 'Should be creator');
}

#[test]
fn test_get_group_members_multiple() {
    let (dispatcher, contract_address, _) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Lagos Beach Trip');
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

// ============== EDGE CASE TESTS ==============

#[test]
#[should_panic(expected: ('Already a member',))]
fn test_creator_adds_self_again() {
    let (dispatcher, contract_address, _) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Lagos Beach Trip');

    // Try to add creator again (already added automatically)
    dispatcher.add_member(group_id, CREATOR());
    stop_cheat_caller_address(contract_address);
}

// ============== ADD EXPENSE TESTS ==============

#[test]
fn test_add_expense_success() {
    let (dispatcher, contract_address, _) = __setup__();

    // Create group and add members
    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Lagos Beach Trip');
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
    let group_id = dispatcher.create_group('Lagos Beach Trip');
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
    let group_id = dispatcher.create_group('Lagos Beach Trip');
    dispatcher.add_expense(group_id, 0, "Zero amount expense");
    stop_cheat_caller_address(contract_address);
}

#[test]
#[should_panic(expected: ('Description cannot be empty',))]
fn test_add_expense_empty_description() {
    let (dispatcher, contract_address, _) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Lagos Beach Trip');
    dispatcher.add_expense(group_id, usd_to_cents(25), ""); // Empty description
    stop_cheat_caller_address(contract_address);
}

// ============== BALANCE CALCULATION TESTS ==============

#[test]
fn test_balance_calculation_simple() {
    let (dispatcher, contract_address, _) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Lagos Beach Trip');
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

fn test_balance_multiple_expenses() {
    let (dispatcher, contract_address, _) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Lagos Beach Trip');
    dispatcher.add_member(group_id, MEMBER_1());

    // CREATOR pays $40 for Airbnb
    dispatcher.add_expense(group_id, usd_to_cents(40), "Airbnb");
    stop_cheat_caller_address(contract_address);

    // MEMBER_1 pays $20 for Uber
    start_cheat_caller_address(contract_address, MEMBER_1());
    dispatcher.add_expense(group_id, usd_to_cents(20), "Uber rides");
    stop_cheat_caller_address(contract_address);

    // Final balances:
    // CREATOR: +$20 from Airbnb, -$10 from Uber = +$10
    // MEMBER_1: -$20 from Airbnb, +$10 from Uber = -$10
    let creator_balance = dispatcher.get_user_balance(CREATOR(), group_id);
    let member1_balance = dispatcher.get_user_balance(MEMBER_1(), group_id);
}

// ============== QUERY FUNCTION TESTS ==============

#[test]
fn test_get_group_expenses() {
    let (dispatcher, contract_address, _) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Lagos Beach Trip');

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
    let group_id = dispatcher.create_group('Lagos Beach Trip');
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

// ============== SETTLEMENT FUNCTION TESTS ==============

#[test]
fn test_settle_balance_success() {
    let (dispatcher, contract_address, erc20_dispatcher) = __setup__();

    // Create group with 2 members
    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Lagos Beach Trip');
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
    let group_id = dispatcher.create_group('Lagos Beach Trip');
    dispatcher.add_member(group_id, MEMBER_1());

    // Add expense so CREATOR is owed money, not owing
    dispatcher.add_expense(group_id, 2000, "Test expense");

    // CREATOR tries to settle but has positive balance (is owed money)
    dispatcher.settle_balance(group_id);
    stop_cheat_caller_address(contract_address);
}

#[test]
fn test_get_withdrawable_amount() {
    let (dispatcher, contract_address, _) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Lagos Beach Trip');
    dispatcher.add_member(group_id, MEMBER_1());
    dispatcher.add_expense(group_id, 2000, "Test expense");
    stop_cheat_caller_address(contract_address);

    // CREATOR should have withdrawable amount
    let creator_withdrawable = dispatcher.get_withdrawable_amount(CREATOR(), group_id);
    let creator_balance: felt252 = dispatcher.get_user_balance(CREATOR(), group_id).into();

    assert!(creator_withdrawable > 0, "Creator should have withdrawable amount");
    assert!(
        creator_withdrawable == creator_balance.into(),
        "Withdrawable should match positive balance",
    );

    // MEMBER_1 should have zero withdrawable (they owe money)
    let member1_withdrawable = dispatcher.get_withdrawable_amount(MEMBER_1(), group_id);
    assert!(member1_withdrawable == 0, "Member1 should have no withdrawable amount");
}

#[test]
fn test_is_group_settled_false() {
    let (dispatcher, contract_address, _) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Lagos Beach Trip');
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
    let group_id = dispatcher.create_group('Lagos Beach Trip');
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
fn test_complex_settlement_scenario() {
    let (dispatcher, contract_address, erc20_dispatcher) = __setup__();

    // Create Lagos Beach Trip scenario: 4 members
    start_cheat_caller_address(contract_address, CREATOR()); // Tolu
    let group_id = dispatcher.create_group('Lagos Beach Trip');
    dispatcher.add_member(group_id, MEMBER_1()); // Ife  
    dispatcher.add_member(group_id, MEMBER_2()); // Chika
    dispatcher.add_member(group_id, NON_CREATOR()); // Sarah

    // Tolu pays $40 for Airbnb
    dispatcher.add_expense(group_id, 4000, "Airbnb for 2 nights");
    stop_cheat_caller_address(contract_address);

    // Sarah pays $20 for Uber
    start_cheat_caller_address(contract_address, NON_CREATOR());
    dispatcher.add_expense(group_id, 2000, "Uber rides");
    stop_cheat_caller_address(contract_address);

    // Check final balances
    let tolu_balance = dispatcher.get_user_balance(CREATOR(), group_id);
    let ife_balance = dispatcher.get_user_balance(MEMBER_1(), group_id);
    let chika_balance = dispatcher.get_user_balance(MEMBER_2(), group_id);
    let sarah_balance = dispatcher.get_user_balance(NON_CREATOR(), group_id);

    // Verify math: Tolu +25, Sarah +5 = +30 | Ife -15, Chika -15 = -30 ✓
    assert(
        tolu_balance + sarah_balance + ife_balance + chika_balance == 0,
        'Balances should sum to zero',
    );

    // Group should not be settled yet
    assert!(!dispatcher.is_group_settled(group_id), "Group should not be settled initially");
}

#[test]
#[should_panic(expected: ('No balance to settle',))]
fn test_settle_zero_balance() {
    let (dispatcher, contract_address, _) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Test Group');

    // Don't add any expenses, so everyone has zero balance
    dispatcher.settle_balance(group_id);
}

#[test]
fn test_proportional_distribution_math() {
    let (dispatcher, contract_address, erc20_dispatcher) = __setup__();

    // Create complex scenario: 3 creditors with different amounts owed
    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Complex Test');
    dispatcher.add_member(group_id, MEMBER_1());
    dispatcher.add_member(group_id, MEMBER_2());
    dispatcher.add_member(group_id, NON_CREATOR());

    // CREATOR pays $60, creates $15 debt for each of 3 others
    dispatcher.add_expense(group_id, 6000, "Big expense");
    stop_cheat_caller_address(contract_address);

    // MEMBER_1 pays $30, creates different balance distribution
    start_cheat_caller_address(contract_address, MEMBER_1());
    dispatcher.add_expense(group_id, 3000, "Medium expense");
    stop_cheat_caller_address(contract_address);

    // Check balances before settlement
    let creator_balance = dispatcher.get_user_balance(CREATOR(), group_id);
    let member1_balance = dispatcher.get_user_balance(MEMBER_1(), group_id);
    let member2_balance = dispatcher.get_user_balance(MEMBER_2(), group_id);
    let non_creator_balance = dispatcher.get_user_balance(NON_CREATOR(), group_id);

    // Verify balances sum to zero
    assert(
        creator_balance + member1_balance + member2_balance + non_creator_balance == 0,
        'Balances should sum to zero',
    );

    // Now test settlement - MEMBER_2 settles their $22.50 debt
    let debt_felt: felt252 = (-member2_balance).into();
    let debt_amount: u256 = debt_felt.into();

    // Setup ERC20 approval
    start_cheat_caller_address(erc20_dispatcher.contract_address, MEMBER_2());
    erc20_dispatcher.approve(contract_address, debt_amount);
    stop_cheat_caller_address(erc20_dispatcher.contract_address);

    start_cheat_caller_address(contract_address, MEMBER_2());
    dispatcher.settle_balance(group_id);
    stop_cheat_caller_address(contract_address);

    // Check balances after settlement - verify proportional distribution
    let new_creator_balance = dispatcher.get_user_balance(CREATOR(), group_id);
    let new_member1_balance = dispatcher.get_user_balance(MEMBER_1(), group_id);
    let new_member2_balance = dispatcher.get_user_balance(MEMBER_2(), group_id);

    // MEMBER_2 should have zero balance
    assert!(new_member2_balance == 0, "Member2 should have zero balance");

    // Verify proportional distribution math
    // Total owed before settlement: $37.5 + $7.5 = $45
    // MEMBER_2 paid $22.5
    // Creator should get: ($37.5 / $45) * $22.5 = $18.75
    // Member1 should get: ($7.5 / $45) * $22.5 = $3.75

    let expected_creator_reduction = 18_750_000_i128; // $18.75 in USDC wei
    let expected_member1_reduction = 3_750_000_i128; // $3.75 in USDC wei

    assert!(
        new_creator_balance == creator_balance - expected_creator_reduction,
        "Creator proportional distribution wrong",
    );
    assert!(
        new_member1_balance == member1_balance - expected_member1_reduction,
        "Member1 proportional distribution wrong",
    );
}

#[test]
fn test_settlement_with_remainder_handling() {
    // Test odd amounts that don't divide evenly
    let (dispatcher, contract_address, erc20_dispatcher) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Remainder Test');
    dispatcher.add_member(group_id, MEMBER_1());
    dispatcher.add_member(group_id, MEMBER_2());

    // Create scenario where settlement amount doesn't divide evenly
    // CREATOR pays $10.01 (1001 cents), split 3 ways = 333.666... each
    dispatcher.add_expense(group_id, 1001, "Odd amount");
    stop_cheat_caller_address(contract_address);

    let member1_balance = dispatcher.get_user_balance(MEMBER_1(), group_id);
    let member2_balance = dispatcher.get_user_balance(MEMBER_2(), group_id);

    // Test that settlement handles remainder correctly
    let debt_felt: felt252 = (-member1_balance).into();
    let debt_amount: u256 = debt_felt.into();

    start_cheat_caller_address(erc20_dispatcher.contract_address, MEMBER_1());
    erc20_dispatcher.approve(contract_address, debt_amount);
    stop_cheat_caller_address(erc20_dispatcher.contract_address);

    start_cheat_caller_address(contract_address, MEMBER_1());
    dispatcher.settle_balance(group_id);
    stop_cheat_caller_address(contract_address);

    // Verify no dust amounts or failed transactions
    let new_member1_balance = dispatcher.get_user_balance(MEMBER_1(), group_id);
    assert!(new_member1_balance == 0, "Settlement should handle remainder");
}

#[test]
#[should_panic(expected: ('No balance to settle',))]
fn test_settle_when_no_creditors() {
    let (dispatcher, contract_address, erc20_dispatcher) = __setup__();

    // Create scenario where everyone has zero or negative balances
    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('No Creditors Test');
    dispatcher.add_member(group_id, MEMBER_1());

    // Both pay equal amounts, so both have zero balance
    dispatcher.add_expense(group_id, 1000, "Equal expense 1");
    stop_cheat_caller_address(contract_address);

    start_cheat_caller_address(contract_address, MEMBER_1());
    dispatcher.add_expense(group_id, 1000, "Equal expense 2");

    // Now both have zero balance, no one to pay
    // This should fail when MEMBER_1 tries to settle
    dispatcher.settle_balance(group_id);
    stop_cheat_caller_address(contract_address);
}

#[test]
fn test_lagos_beach_trip_complex_settlement() {
    let (dispatcher, contract_address, erc20_dispatcher) = __setup__();

    // Create Lagos Beach Trip scenario: 4 members (Tolu, Ife, Chika, Sarah)
    start_cheat_caller_address(contract_address, CREATOR()); // Tolu
    let group_id = dispatcher.create_group('Lagos Beach Trip');
    dispatcher.add_member(group_id, MEMBER_1()); // Ife  
    dispatcher.add_member(group_id, MEMBER_2()); // Chika
    dispatcher.add_member(group_id, NON_CREATOR()); // Sarah

    // Tolu pays $40 for Airbnb
    dispatcher.add_expense(group_id, 4000, "Airbnb for 2 nights");
    stop_cheat_caller_address(contract_address);

    // Sarah pays $20 for Uber
    start_cheat_caller_address(contract_address, NON_CREATOR());
    dispatcher.add_expense(group_id, 2000, "Uber rides");
    stop_cheat_caller_address(contract_address);

    // Check final balances after both expenses
    let tolu_balance = dispatcher.get_user_balance(CREATOR(), group_id);
    let ife_balance = dispatcher.get_user_balance(MEMBER_1(), group_id);
    let chika_balance = dispatcher.get_user_balance(MEMBER_2(), group_id);
    let sarah_balance = dispatcher.get_user_balance(NON_CREATOR(), group_id);

    // Verify math: All balances should sum to zero
    assert(
        tolu_balance + sarah_balance + ife_balance + chika_balance == 0,
        'Balances should sum to zero',
    );

    // Verify expected amounts (in USDC wei)
    let expected_tolu = 25_000_000_i128; // +$25
    let expected_ife = -15_000_000_i128; // -$15
    let expected_chika = -15_000_000_i128; // -$15
    let expected_sarah = 5_000_000_i128; // +$5

    assert(tolu_balance == expected_tolu, 'Tolu balance incorrect');
    assert(ife_balance == expected_ife, 'Ife balance incorrect');
    assert(chika_balance == expected_chika, 'Chika balance incorrect');
    assert(sarah_balance == expected_sarah, 'Sarah balance incorrect');

    // Group should not be settled yet
    assert!(!dispatcher.is_group_settled(group_id), "Group should not be settled initially");

    // Ife settles her $15 debt
    let debt_felt: felt252 = (-ife_balance).into();
    let ife_debt: u256 = debt_felt.into();

    // Setup ERC20 approval for Ife
    start_cheat_caller_address(erc20_dispatcher.contract_address, MEMBER_1());
    erc20_dispatcher.approve(contract_address, ife_debt);
    stop_cheat_caller_address(erc20_dispatcher.contract_address);

    start_cheat_caller_address(contract_address, MEMBER_1());
    let ife_settled_amount = dispatcher.settle_balance(group_id);
    stop_cheat_caller_address(contract_address);

    // Check balances after Ife's settlement
    let tolu_after_ife = dispatcher.get_user_balance(CREATOR(), group_id);
    let ife_after_settlement = dispatcher.get_user_balance(MEMBER_1(), group_id);
    let sarah_after_ife = dispatcher.get_user_balance(NON_CREATOR(), group_id);

    // Ife should have zero balance
    assert!(ife_after_settlement == 0, "Ife should have zero balance after settlement");

    // Verify proportional distribution of Ife's $15 payment:
    // Total owed before: Tolu $25 + Sarah $5 = $30
    // Tolu gets: ($25/$30) * $15 = $12.50
    // Sarah gets: ($5/$30) * $15 = $2.50
    let expected_tolu_reduction = 12_500_000_i128; // $12.50
    let expected_sarah_reduction = 2_500_000_i128; // $2.50

    assert!(
        tolu_after_ife == tolu_balance - expected_tolu_reduction,
        "Tolu proportional distribution wrong",
    );
    assert!(
        sarah_after_ife == sarah_balance - expected_sarah_reduction,
        "Sarah proportional distribution wrong",
    );

    // Chika settles her $15 debt
    let debt_felt: felt252 = (-chika_balance).into();
    let chika_debt: u256 = debt_felt.into();

    start_cheat_caller_address(erc20_dispatcher.contract_address, MEMBER_2());
    erc20_dispatcher.approve(contract_address, chika_debt);
    stop_cheat_caller_address(erc20_dispatcher.contract_address);

    start_cheat_caller_address(contract_address, MEMBER_2());
    let chika_settled_amount = dispatcher.settle_balance(group_id);
    stop_cheat_caller_address(contract_address);

    // Check final balances
    let final_tolu = dispatcher.get_user_balance(CREATOR(), group_id);
    let final_ife = dispatcher.get_user_balance(MEMBER_1(), group_id);
    let final_chika = dispatcher.get_user_balance(MEMBER_2(), group_id);
    let final_sarah = dispatcher.get_user_balance(NON_CREATOR(), group_id);

    // Everyone should have zero balance now
    assert(final_tolu == 0, 'Tolu should have zero balance');
    assert(final_ife == 0, 'Ife should have zero balance');
    assert(final_chika == 0, 'Chika should have zero balance');
    assert(final_sarah == 0, 'Sarah should have zero balance');

    // Group should be fully settled
    assert(dispatcher.is_group_settled(group_id), 'Group should be fully settled');
}

#[test]
#[should_panic(expected: ('No balance to settle',))]
fn test_settle_after_group_already_settled() {
    let (dispatcher, contract_address, erc20_dispatcher) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Already Settled Test');
    dispatcher.add_member(group_id, MEMBER_1());

    // Create equal expenses so everyone has zero balance
    dispatcher.add_expense(group_id, 1000, "Equal expense 1");
    stop_cheat_caller_address(contract_address);

    start_cheat_caller_address(contract_address, MEMBER_1());
    dispatcher.add_expense(group_id, 1000, "Equal expense 2");

    // Now everyone has zero balance (group is settled)
    assert(dispatcher.is_group_settled(group_id), 'Group should be settled');

    // Try to settle when balance is already zero - should fail
    dispatcher.settle_balance(group_id);
    stop_cheat_caller_address(contract_address);
}
