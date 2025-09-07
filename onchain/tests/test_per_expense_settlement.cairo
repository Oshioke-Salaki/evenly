use broke_together::interface::{IBrokeTogetherDispatcher, IBrokeTogetherDispatcherTrait};
use broke_together::types::{ExpenseDebt, GroupStatus};
use broke_together::utils::i129::{i129, i129Impl, i129Trait};
use core::num::traits::Zero;
use openzeppelin_token::erc20::interface::{IERC20Dispatcher, IERC20DispatcherTrait};
use snforge_std::{start_cheat_caller_address, stop_cheat_caller_address};
use starknet::ContractAddress;
use super::test_utils::{
    CREATOR, EMOJI, MEMBER_1, MEMBER_2, NON_CREATOR, __setup__, assert_balance_eq, usd_to_cents,
};

// EXPENSE DEBT CREATION TESTS

#[test]
fn test_expense_debt_creation() {
    let (dispatcher, contract_address, _) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Debt Creation Test', EMOJI());
    dispatcher.add_member(group_id, MEMBER_1());
    dispatcher.add_member(group_id, MEMBER_2());

    // CREATOR pays $30, split 3 ways = $10 each for others
    let expense_id = dispatcher.add_expense(group_id, 3000, "Test expense");
    stop_cheat_caller_address(contract_address);

    // Check that expense debts were created
    let expense_debts = dispatcher.get_expense_debts(expense_id);
    assert(expense_debts.len() == 2, 'Should create 2 debts'); // MEMBER_1 and MEMBER_2 owe money

    // Verify debt amounts (in USDC wei)
    let expected_debt_amount = 10_000_000_u256; // $10 in USDC wei

    let mut found_member1_debt = false;
    let mut found_member2_debt = false;

    for debt in expense_debts {
        if *debt.debtor == MEMBER_1() {
            assert(*debt.amount == expected_debt_amount, 'Member1 debt amount wrong');
            assert!(!*debt.is_settled, "Member1 debt should not be settled");
            found_member1_debt = true;
        } else if *debt.debtor == MEMBER_2() {
            assert(*debt.amount == expected_debt_amount, 'Member2 debt amount wrong');
            assert!(!*debt.is_settled, "Member2 debt should not be settled");
            found_member2_debt = true;
        }
    }

    assert(found_member1_debt, 'Should find Member1 debt');
    assert(found_member2_debt, 'Should find Member2 debt');
}

#[test]
fn test_no_debt_created_for_payer() {
    let (dispatcher, contract_address, _) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Payer Debt Test', EMOJI());
    dispatcher.add_member(group_id, MEMBER_1());

    let expense_id = dispatcher.add_expense(group_id, 2000, "Payer test");
    stop_cheat_caller_address(contract_address);

    // Check that no debt was created for the payer (CREATOR)
    let creator_debt_amount = dispatcher.get_user_debt_for_expense(CREATOR(), expense_id);
    assert(creator_debt_amount == 0, 'Payer should have no debt');

    // But MEMBER_1 should have debt
    let member1_debt_amount = dispatcher.get_user_debt_for_expense(MEMBER_1(), expense_id);
    assert(member1_debt_amount > 0, 'Member1 should have debt');
}

// INDIVIDUAL EXPENSE SETTLEMENT TESTS

#[test]
fn test_settle_individual_expense() {
    let (dispatcher, contract_address, erc20_dispatcher) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Individual Settlement', EMOJI());
    dispatcher.add_member(group_id, MEMBER_1());

    // CREATOR pays $20, MEMBER_1 owes $10
    let expense_id = dispatcher.add_expense(group_id, 2000, "Individual test expense");
    stop_cheat_caller_address(contract_address);

    // Check initial state
    let member1_debt = dispatcher.get_user_debt_for_expense(MEMBER_1(), expense_id);
    assert(member1_debt == 10_000_000, 'Member1 should owe $10');
    assert(!dispatcher.is_expense_settled_by_user(expense_id, MEMBER_1()), 'Should not be settled');

    // Record initial token balances
    let creator_initial_tokens = erc20_dispatcher.balance_of(CREATOR());
    let member1_initial_tokens = erc20_dispatcher.balance_of(MEMBER_1());

    // MEMBER_1 settles this specific expense
    start_cheat_caller_address(erc20_dispatcher.contract_address, MEMBER_1());
    erc20_dispatcher.approve(contract_address, member1_debt);
    stop_cheat_caller_address(erc20_dispatcher.contract_address);

    start_cheat_caller_address(contract_address, MEMBER_1());
    let settled_amount = dispatcher.settle_expense(expense_id);
    stop_cheat_caller_address(contract_address);

    // Verify settlement
    assert!(settled_amount == member1_debt, "Settled amount should match debt");
    assert(dispatcher.is_expense_settled_by_user(expense_id, MEMBER_1()), 'Should be settled');

    let new_debt = dispatcher.get_user_debt_for_expense(MEMBER_1(), expense_id);
    assert!(new_debt == 0, "Debt should be zero after settlement");

    // Verify token transfers
    let creator_final_tokens = erc20_dispatcher.balance_of(CREATOR());
    let member1_final_tokens = erc20_dispatcher.balance_of(MEMBER_1());

    assert(
        creator_final_tokens - creator_initial_tokens == member1_debt,
        'Creator should receive tokens',
    );
    assert(
        member1_initial_tokens - member1_final_tokens == member1_debt, 'Member1 should pay tokens',
    );

    // Verify overall balances are updated too
    let member1_balance = dispatcher.get_user_balance(MEMBER_1(), group_id);
    let creator_balance = dispatcher.get_user_balance(CREATOR(), group_id);

    assert!(member1_balance.is_zero(), "Member1 overall balance should be zero");
    assert!(creator_balance.is_zero(), "Creator overall balance should be zero");
}

#[test]
fn test_partial_settlement_multiple_expenses() {
    let (dispatcher, contract_address, erc20_dispatcher) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Partial Settlement Test', EMOJI());
    dispatcher.add_member(group_id, MEMBER_1());

    // Add two expenses
    let expense1_id = dispatcher.add_expense(group_id, 2000, "First expense"); // $20
    let expense2_id = dispatcher.add_expense(group_id, 3000, "Second expense"); // $30
    stop_cheat_caller_address(contract_address);

    // Member1 should owe $10 + $15 = $25 total
    let debt1 = dispatcher.get_user_debt_for_expense(MEMBER_1(), expense1_id);
    let debt2 = dispatcher.get_user_debt_for_expense(MEMBER_1(), expense2_id);
    let total_debt = debt1 + debt2;

    // Check initial overall balance
    let initial_balance = dispatcher.get_user_balance(MEMBER_1(), group_id);
    assert_balance_eq(initial_balance, total_debt, true, 'Initial bal should be -ve');

    // Settle only the first expense
    start_cheat_caller_address(erc20_dispatcher.contract_address, MEMBER_1());
    erc20_dispatcher.approve(contract_address, debt1);
    stop_cheat_caller_address(erc20_dispatcher.contract_address);

    start_cheat_caller_address(contract_address, MEMBER_1());
    dispatcher.settle_expense(expense1_id);
    stop_cheat_caller_address(contract_address);

    // Verify partial settlement
    assert(
        dispatcher.is_expense_settled_by_user(expense1_id, MEMBER_1()),
        'Expense1 should be settled',
    );
    assert(
        !dispatcher.is_expense_settled_by_user(expense2_id, MEMBER_1()),
        'Expense2 should not be settled',
    );

    // Check remaining debt and balance
    let remaining_debt = dispatcher.get_user_debt_for_expense(MEMBER_1(), expense2_id);
    assert(remaining_debt == debt2, 'Should still owe for expense2');

    let new_balance = dispatcher.get_user_balance(MEMBER_1(), group_id);
    assert_balance_eq(new_balance, debt2, true, 'Bal should reflect debt');
}

// QUERY FUNCTION TESTS

#[test]
fn test_get_user_expense_debts() {
    let (dispatcher, contract_address, _) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('User Debts Test', EMOJI());
    dispatcher.add_member(group_id, MEMBER_1());
    dispatcher.add_member(group_id, MEMBER_2());

    // Add multiple expenses
    dispatcher.add_expense(group_id, 3000, "Expense 1"); // $30
    dispatcher.add_expense(group_id, 6000, "Expense 2"); // $60
    stop_cheat_caller_address(contract_address);

    // Get MEMBER_1's debts in this group
    let member1_debts = dispatcher.get_user_expense_debts(MEMBER_1(), group_id);
    assert(member1_debts.len() == 2, 'Member1 should have 2 debts');

    // Verify debt amounts
    let expected_debt1 = 10_000_000_u256; // $10 in USDC wei (30/3)
    let expected_debt2 = 20_000_000_u256; // $20 in USDC wei (60/3)

    let mut total_debt = 0_u256;
    for debt in member1_debts {
        total_debt += *debt.amount;
        assert!(*debt.debtor == MEMBER_1(), "All debts should belong to Member1");
        assert!(!*debt.is_settled, "Debts should not be settled initially");
    }

    assert!(total_debt == expected_debt1 + expected_debt2, "Total debt should match expected");
}

#[test]
fn test_get_expense_debts() {
    let (dispatcher, contract_address, _) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Expense Debts Test', EMOJI());
    dispatcher.add_member(group_id, MEMBER_1());
    dispatcher.add_member(group_id, MEMBER_2());
    dispatcher.add_member(group_id, NON_CREATOR());

    // CREATOR pays $40, others should owe $10 each
    let expense_id = dispatcher.add_expense(group_id, 4000, "Big expense");
    stop_cheat_caller_address(contract_address);

    // Get all debts for this expense
    let expense_debts = dispatcher.get_expense_debts(expense_id);
    assert(expense_debts.len() == 3, 'Should have 3 debts'); // All members except payer

    // Verify all debtors and amounts
    let expected_amount = 10_000_000_u256; // $10 in USDC wei
    let mut found = 0; //

    for debt in expense_debts {
        assert(*debt.amount == expected_amount, 'All debts should be $10');
        assert!(*debt.expense_id == expense_id, "All debts should be for this expense");

        if *debt.debtor == MEMBER_1() {
            found += 1;
        } else if *debt.debtor == MEMBER_2() {
            found += 1;
        } else if *debt.debtor == NON_CREATOR() {
            found += 1;
        }
    }

    assert(found == 3, 'Should find all members');
}

// ERROR CONDITION TESTS

#[test]
#[should_panic(expected: ('No debt for this expense',))]
fn test_settle_expense_no_debt() {
    let (dispatcher, contract_address, _) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('No Debt Test', EMOJI());
    dispatcher.add_member(group_id, MEMBER_1());

    let expense_id = dispatcher.add_expense(group_id, 2000, "Creator expense");

    // CREATOR tries to settle their own expense (they have no debt)
    dispatcher.settle_expense(expense_id);
    stop_cheat_caller_address(contract_address);
}

#[test]
#[should_panic(expected: ('Debt already settled',))]
fn test_settle_expense_already_settled() {
    let (dispatcher, contract_address, erc20_dispatcher) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Already Settled Test', EMOJI());
    dispatcher.add_member(group_id, MEMBER_1());

    let expense_id = dispatcher.add_expense(group_id, 2000, "Test expense");
    stop_cheat_caller_address(contract_address);

    // Settle once
    let debt = dispatcher.get_user_debt_for_expense(MEMBER_1(), expense_id);

    start_cheat_caller_address(erc20_dispatcher.contract_address, MEMBER_1());
    erc20_dispatcher.approve(contract_address, debt);
    stop_cheat_caller_address(erc20_dispatcher.contract_address);

    start_cheat_caller_address(contract_address, MEMBER_1());
    dispatcher.settle_expense(expense_id);

    // Try to settle again - should fail
    dispatcher.settle_expense(expense_id);
    stop_cheat_caller_address(contract_address);
}

#[test]
#[should_panic(expected: ('Expense does not exist',))]
fn test_settle_nonexistent_expense() {
    let (dispatcher, contract_address, _) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    dispatcher.settle_expense(999); // Non-existent expense
    stop_cheat_caller_address(contract_address);
}

// INTEGRATION WITH BULK SETTLEMENT TESTS

#[test]
fn test_mixed_individual_and_bulk_settlement() {
    let (dispatcher, contract_address, erc20_dispatcher) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Mixed Settlement Test', EMOJI());
    dispatcher.add_member(group_id, MEMBER_1());

    // Add three expenses
    let expense1_id = dispatcher.add_expense(group_id, 2000, "Expense 1"); // $20
    let expense2_id = dispatcher.add_expense(group_id, 3000, "Expense 2"); // $30  
    let expense3_id = dispatcher.add_expense(group_id, 4000, "Expense 3"); // $40
    stop_cheat_caller_address(contract_address);

    // Member1 should owe $10 + $15 + $20 = $45 total
    let total_balance = dispatcher.get_user_balance(MEMBER_1(), group_id);
    assert_balance_eq(total_balance, 45_000_000, true, 'Initial total balance wrong');

    // Check initial global debt state
    let member1_initial_global_debt = dispatcher.get_user_total_debt(MEMBER_1());
    let member1_initial_global_credit = dispatcher.get_user_total_credit(MEMBER_1());
    let creator_initial_global_credit = dispatcher.get_user_total_credit(CREATOR());

    assert!(
        member1_initial_global_debt == 45_000_000, "Member1 should have $45 global debt initially",
    );
    assert!(member1_initial_global_credit == 0, "Member1 should have no global credit initially");
    assert!(
        creator_initial_global_credit == 45_000_000,
        "Creator should have $45 global credit initially",
    );

    // Check net balances
    let member1_net_initial = dispatcher.get_user_net_balance_global(MEMBER_1());
    let creator_net_initial = dispatcher.get_user_net_balance_global(CREATOR());
    assert_balance_eq(member1_net_initial, 45_000_000, true, 'Member1 net should be -$45');
    assert_balance_eq(creator_net_initial, 45_000_000, false, 'Creator net should be +$45');

    // Settle expense 2 individually
    let debt2 = dispatcher.get_user_debt_for_expense(MEMBER_1(), expense2_id);

    start_cheat_caller_address(erc20_dispatcher.contract_address, MEMBER_1());
    erc20_dispatcher.approve(contract_address, debt2);
    stop_cheat_caller_address(erc20_dispatcher.contract_address);

    start_cheat_caller_address(contract_address, MEMBER_1());
    dispatcher.settle_expense(expense2_id);
    stop_cheat_caller_address(contract_address);

    // Check remaining balance
    let remaining_balance = dispatcher.get_user_balance(MEMBER_1(), group_id);
    assert_balance_eq(remaining_balance, 30_000_000, true, 'Remaining balance should be $30');

    // Check global debt after individual settlement
    let member1_global_debt_after_individual = dispatcher.get_user_total_debt(MEMBER_1());
    let creator_global_credit_after_individual = dispatcher.get_user_total_credit(CREATOR());

    assert!(
        member1_global_debt_after_individual == 30_000_000,
        "Member1 global debt should be $30 after individual settlement",
    );
    assert!(
        creator_global_credit_after_individual == 30_000_000,
        "Creator global credit should be $30 after individual settlement",
    );

    // Check net balances after individual settlement
    let member1_net_after_individual = dispatcher.get_user_net_balance_global(MEMBER_1());
    let creator_net_after_individual = dispatcher.get_user_net_balance_global(CREATOR());
    assert_balance_eq(member1_net_after_individual, 30_000_000, true, 'Member1 net should be -$30');
    assert_balance_eq(
        creator_net_after_individual, 30_000_000, false, 'Creator net should be +$30',
    );

    // Now settle remaining debts with bulk settlement
    let remaining_debt_amount = (-remaining_balance).try_into().unwrap();

    start_cheat_caller_address(erc20_dispatcher.contract_address, MEMBER_1());
    erc20_dispatcher.approve(contract_address, remaining_debt_amount);
    stop_cheat_caller_address(erc20_dispatcher.contract_address);

    start_cheat_caller_address(contract_address, MEMBER_1());
    dispatcher.settle_balance(group_id);
    stop_cheat_caller_address(contract_address);

    // Verify everything is settled
    assert(dispatcher.is_group_settled(group_id), 'Group should be fully settled');
    assert(
        dispatcher.is_expense_settled_by_user(expense1_id, MEMBER_1()),
        'Expense1 should be settled',
    );
    assert(
        dispatcher.is_expense_settled_by_user(expense2_id, MEMBER_1()),
        'Expense2 should be settled',
    );
    assert(
        dispatcher.is_expense_settled_by_user(expense3_id, MEMBER_1()),
        'Expense3 should be settled',
    );

    // Verify all global debts are zero after full settlement
    let member1_final_global_debt = dispatcher.get_user_total_debt(MEMBER_1());
    let member1_final_global_credit = dispatcher.get_user_total_credit(MEMBER_1());
    let creator_final_global_debt = dispatcher.get_user_total_debt(CREATOR());
    let creator_final_global_credit = dispatcher.get_user_total_credit(CREATOR());

    assert!(member1_final_global_debt == 0, "Member1 final global debt should be zero");
    assert!(member1_final_global_credit == 0, "Member1 final global credit should be zero");
    assert!(creator_final_global_debt == 0, "Creator final global debt should be zero");
    assert!(creator_final_global_credit == 0, "Creator final global credit should be zero");

    // Check final net balances are zero
    let member1_net_final = dispatcher.get_user_net_balance_global(MEMBER_1());
    let creator_net_final = dispatcher.get_user_net_balance_global(CREATOR());
    assert!(member1_net_final.is_zero(), "Member1 final net should be zero");
    assert!(creator_net_final.is_zero(), "Creator final net should be zero");
}

#[test]
fn test_lagos_beach_trip_per_expense_settlement() {
    let (dispatcher, contract_address, erc20_dispatcher) = __setup__();

    // Create Lagos Beach Trip scenario: 4 members
    start_cheat_caller_address(contract_address, CREATOR()); // Tolu
    let group_id = dispatcher.create_group('Lagos Beach Trip Per-Expense', EMOJI());
    dispatcher.add_member(group_id, MEMBER_1()); // Ife  
    dispatcher.add_member(group_id, MEMBER_2()); // Chika
    dispatcher.add_member(group_id, NON_CREATOR()); // Sarah

    // Tolu pays $40 for Airbnb
    let airbnb_expense_id = dispatcher.add_expense(group_id, 4000, "Airbnb for 2 nights");
    stop_cheat_caller_address(contract_address);

    // Sarah pays $20 for Uber
    start_cheat_caller_address(contract_address, NON_CREATOR());
    let uber_expense_id = dispatcher.add_expense(group_id, 2000, "Uber rides");
    stop_cheat_caller_address(contract_address);

    // Check individual expense debts
    // For Airbnb ($40 / 4 = $10 each): Ife, Chika, Sarah owe $10 each
    let ife_airbnb_debt = dispatcher.get_user_debt_for_expense(MEMBER_1(), airbnb_expense_id);
    let chika_airbnb_debt = dispatcher.get_user_debt_for_expense(MEMBER_2(), airbnb_expense_id);
    let sarah_airbnb_debt = dispatcher.get_user_debt_for_expense(NON_CREATOR(), airbnb_expense_id);

    assert(ife_airbnb_debt == 10_000_000, 'Ife Airbnb debt should be $10');
    assert(chika_airbnb_debt == 10_000_000, 'Chika Airbnb debt should be $10');
    assert(sarah_airbnb_debt == 10_000_000, 'Sarah Airbnb debt should be $10');

    // For Uber ($20 / 4 = $5 each): Tolu, Ife, Chika owe $5 each
    let tolu_uber_debt = dispatcher.get_user_debt_for_expense(CREATOR(), uber_expense_id);
    let ife_uber_debt = dispatcher.get_user_debt_for_expense(MEMBER_1(), uber_expense_id);
    let chika_uber_debt = dispatcher.get_user_debt_for_expense(MEMBER_2(), uber_expense_id);

    assert(tolu_uber_debt == 5_000_000, 'Tolu Uber debt should be $5');
    assert(ife_uber_debt == 5_000_000, 'Ife Uber debt should be $5');
    assert(chika_uber_debt == 5_000_000, 'Chika Uber debt should be $5');

    // Ife decides to settle only the Airbnb expense first
    start_cheat_caller_address(erc20_dispatcher.contract_address, MEMBER_1());
    erc20_dispatcher.approve(contract_address, ife_airbnb_debt);
    stop_cheat_caller_address(erc20_dispatcher.contract_address);

    start_cheat_caller_address(contract_address, MEMBER_1());
    dispatcher.settle_expense(airbnb_expense_id);
    stop_cheat_caller_address(contract_address);

    // Verify Ife's partial settlement
    assert!(
        dispatcher.is_expense_settled_by_user(airbnb_expense_id, MEMBER_1()),
        "Ife should have settled Airbnb",
    );
    assert!(
        !dispatcher.is_expense_settled_by_user(uber_expense_id, MEMBER_1()),
        "Ife should not have settled Uber",
    );

    // Check Ife's remaining debt and balance
    let ife_remaining_uber = dispatcher.get_user_debt_for_expense(MEMBER_1(), uber_expense_id);
    assert!(ife_remaining_uber == 5_000_000, "Ife should still owe $5 for Uber");

    let ife_balance = dispatcher.get_user_balance(MEMBER_1(), group_id);
    assert_balance_eq(ife_balance, 5_000_000, true, 'Ife balance should be -$5');

    // Chika settles both expenses at once using bulk settlement
    let chika_total_debt = chika_airbnb_debt + chika_uber_debt;

    start_cheat_caller_address(erc20_dispatcher.contract_address, MEMBER_2());
    erc20_dispatcher.approve(contract_address, chika_total_debt);
    stop_cheat_caller_address(erc20_dispatcher.contract_address);

    start_cheat_caller_address(contract_address, MEMBER_2());
    dispatcher.settle_balance(group_id);
    stop_cheat_caller_address(contract_address);

    // Verify Chika's full settlement
    assert!(
        dispatcher.is_expense_settled_by_user(airbnb_expense_id, MEMBER_2()),
        "Chika should have settled Airbnb",
    );
    assert(
        dispatcher.is_expense_settled_by_user(uber_expense_id, MEMBER_2()),
        'Chika should have settled Uber',
    );

    let chika_balance = dispatcher.get_user_balance(MEMBER_2(), group_id);
    assert(chika_balance.is_zero(), 'Chika balance should be zero');

    // Verify group is not yet fully settled (others still have debts)
    assert!(!dispatcher.is_group_settled(group_id), "Group should not be fully settled yet");
}

#[test]
fn test_multiple_payers_per_expense_settlement() {
    let (dispatcher, contract_address, erc20_dispatcher) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Multiple Payers Test', EMOJI());
    dispatcher.add_member(group_id, MEMBER_1());
    dispatcher.add_member(group_id, MEMBER_2());

    // CREATOR pays $30 (others owe $20 total to Creator)
    let expense1_id = dispatcher.add_expense(group_id, 3000, "Creator expense");
    stop_cheat_caller_address(contract_address);

    // MEMBER_1 pays $60 (others owe $40 total to Member1)
    start_cheat_caller_address(contract_address, MEMBER_1());
    let expense2_id = dispatcher.add_expense(group_id, 6000, "Member1 expense");
    stop_cheat_caller_address(contract_address);

    // Check balances after both expenses
    // Creator: +$20 (from expense1) - $20 (to expense2) = $0
    // Member1: -$10 (from expense1) + $40 (from expense2) = +$30
    // Member2: -$10 (from expense1) - $20 (from expense2) = -$30
    let creator_balance = dispatcher.get_user_balance(CREATOR(), group_id);
    let member1_balance = dispatcher.get_user_balance(MEMBER_1(), group_id);
    let member2_balance = dispatcher.get_user_balance(MEMBER_2(), group_id);

    // Verify the CORRECT math
    assert!(creator_balance.is_zero(), "Creator should have zero balance");
    assert_balance_eq(member1_balance, 30_000_000, false, 'Member1 should be owed $30');
    assert_balance_eq(member2_balance, 30_000_000, true, 'Member2 should owe $30');

    // Check individual debts for MEMBER_2
    let member2_debt1 = dispatcher.get_user_debt_for_expense(MEMBER_2(), expense1_id);
    let member2_debt2 = dispatcher.get_user_debt_for_expense(MEMBER_2(), expense2_id);

    assert!(member2_debt1 == 10_000_000, "Member2 should owe $10 for expense1");
    assert!(member2_debt2 == 20_000_000, "Member2 should owe $20 for expense2");

    // MEMBER_2 settles only expense2 (pays $20 to MEMBER_1)
    start_cheat_caller_address(erc20_dispatcher.contract_address, MEMBER_2());
    erc20_dispatcher.approve(contract_address, member2_debt2);
    stop_cheat_caller_address(erc20_dispatcher.contract_address);

    start_cheat_caller_address(contract_address, MEMBER_2());
    let settled_amount = dispatcher.settle_expense(expense2_id);
    stop_cheat_caller_address(contract_address);

    // Verify selective settlement
    assert(settled_amount == member2_debt2, 'Should settle exact amount');
    assert!(
        !dispatcher.is_expense_settled_by_user(expense1_id, MEMBER_2()),
        "Expense1 should not be settled",
    );
    assert!(
        dispatcher.is_expense_settled_by_user(expense2_id, MEMBER_2()),
        "Expense2 should be settled",
    );

    // Check balances after settlement:
    // Member2: was -$30, paid $20, now -$10
    // Member1: was +$30, received $20, now +$10
    let member2_new_balance = dispatcher.get_user_balance(MEMBER_2(), group_id);
    let member1_new_balance = dispatcher.get_user_balance(MEMBER_1(), group_id);
    let creator_new_balance = dispatcher.get_user_balance(CREATOR(), group_id);

    assert_balance_eq(member2_new_balance, 10_000_000, true, 'Member2 should owe $10');
    assert_balance_eq(member1_new_balance, 10_000_000, false, 'Member1 should be owed $10');
    assert!(creator_new_balance.is_zero(), "Creator balance should remain zero");
}

#[test]
fn test_bulk_settlement_marks_individual_debts_as_settled() {
    let (dispatcher, contract_address, erc20_dispatcher) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Bulk Settlement Fix Test', EMOJI());
    dispatcher.add_member(group_id, MEMBER_1());

    // Add multiple expenses
    let expense1_id = dispatcher.add_expense(group_id, 2000, "Expense 1");
    let expense2_id = dispatcher.add_expense(group_id, 3000, "Expense 2");
    stop_cheat_caller_address(contract_address);

    // Verify initial state - debts not settled
    assert!(
        !dispatcher.is_expense_settled_by_user(expense1_id, MEMBER_1()),
        "Expense1 should not be settled initially",
    );
    assert!(
        !dispatcher.is_expense_settled_by_user(expense2_id, MEMBER_1()),
        "Expense2 should not be settled initially",
    );

    // Use bulk settlement to settle all debts at once
    let member1_balance = dispatcher.get_user_balance(MEMBER_1(), group_id);
    let total_debt: u256 = (-member1_balance).try_into().unwrap();

    start_cheat_caller_address(erc20_dispatcher.contract_address, MEMBER_1());
    erc20_dispatcher.approve(contract_address, total_debt);
    stop_cheat_caller_address(erc20_dispatcher.contract_address);

    start_cheat_caller_address(contract_address, MEMBER_1());
    dispatcher.settle_balance(group_id);
    stop_cheat_caller_address(contract_address);

    // Verify bulk settlement marked individual debts as settled
    assert!(
        dispatcher.is_expense_settled_by_user(expense1_id, MEMBER_1()),
        "Expense1 should be settled after bulk settlement",
    );
    assert!(
        dispatcher.is_expense_settled_by_user(expense2_id, MEMBER_1()),
        "Expense2 should be settled after bulk settlement",
    );

    // Verify no outstanding debts
    let debt1 = dispatcher.get_user_debt_for_expense(MEMBER_1(), expense1_id);
    let debt2 = dispatcher.get_user_debt_for_expense(MEMBER_1(), expense2_id);
    assert!(debt1 == 0, "Should have no debt for expense1");
    assert!(debt2 == 0, "Should have no debt for expense2");
}
