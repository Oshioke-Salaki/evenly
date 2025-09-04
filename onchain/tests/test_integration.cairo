use broke_together::interface::{IBrokeTogetherDispatcher, IBrokeTogetherDispatcherTrait};
use broke_together::types::{Group, GroupStatus};
use openzeppelin_token::erc20::interface::{IERC20Dispatcher, IERC20DispatcherTrait};
use snforge_std::{start_cheat_caller_address, stop_cheat_caller_address};
use starknet::ContractAddress;
use super::test_utils::{
    CREATOR, EMOJI, MEMBER_1, MEMBER_2, NON_CREATOR, __setup__, get_u256, usd_to_cents,
};

#[test]
fn test_complex_settlement_then_close() {
    let (dispatcher, contract_address, erc20_dispatcher) = __setup__();

    // Create Lagos Beach Trip scenario
    start_cheat_caller_address(contract_address, CREATOR()); // Tolu
    let group_id = dispatcher.create_group('Lagos Beach Trip Final', EMOJI());
    dispatcher.add_member(group_id, MEMBER_1()); // Ife  
    dispatcher.add_member(group_id, MEMBER_2()); // Chika
    dispatcher.add_member(group_id, NON_CREATOR()); // Sarah

    // Add expenses
    dispatcher.add_expense(group_id, 4000, "Airbnb for 2 nights");
    stop_cheat_caller_address(contract_address);

    start_cheat_caller_address(contract_address, NON_CREATOR());
    dispatcher.add_expense(group_id, 2000, "Uber rides");
    stop_cheat_caller_address(contract_address);

    // Settle all debts
    // Ife settles
    let ife_debt: u256 = get_u256(dispatcher.get_user_balance(MEMBER_1(), group_id));
    start_cheat_caller_address(erc20_dispatcher.contract_address, MEMBER_1());
    erc20_dispatcher.approve(contract_address, ife_debt);
    stop_cheat_caller_address(erc20_dispatcher.contract_address);

    start_cheat_caller_address(contract_address, MEMBER_1());
    dispatcher.settle_balance(group_id);
    stop_cheat_caller_address(contract_address);

    // Chika settles
    let chika_debt: u256 = get_u256(dispatcher.get_user_balance(MEMBER_2(), group_id));
    start_cheat_caller_address(erc20_dispatcher.contract_address, MEMBER_2());
    erc20_dispatcher.approve(contract_address, chika_debt);
    stop_cheat_caller_address(erc20_dispatcher.contract_address);

    start_cheat_caller_address(contract_address, MEMBER_2());
    dispatcher.settle_balance(group_id);
    stop_cheat_caller_address(contract_address);

    // Verify group is settled
    assert(dispatcher.is_group_settled(group_id), 'Group should be settled');

    // Now creator can close the group
    start_cheat_caller_address(contract_address, CREATOR());
    dispatcher.close_group(group_id);

    let final_group = dispatcher.get_group(group_id);
    assert(final_group.status == GroupStatus::Closed.into(), 'Group should be closed');
    assert(final_group.total_owed == 0, 'Total owed should be zero');
    assert(final_group.creditor_count == 0, 'No creditors should remain');
    stop_cheat_caller_address(contract_address);
}

#[test]
fn test_workflow_create_expense_settle_close() {
    let (dispatcher, contract_address, erc20_dispatcher) = __setup__();

    // 1. Create group
    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Complete Workflow', EMOJI());
    dispatcher.add_member(group_id, MEMBER_1());

    // 2. Add expense
    dispatcher.add_expense(group_id, usd_to_cents(30), "Complete workflow test");
    stop_cheat_caller_address(contract_address);

    // 3. Settle balance
    let debt: u256 = get_u256(dispatcher.get_user_balance(MEMBER_1(), group_id));

    start_cheat_caller_address(erc20_dispatcher.contract_address, MEMBER_1());
    erc20_dispatcher.approve(contract_address, debt);
    stop_cheat_caller_address(erc20_dispatcher.contract_address);

    start_cheat_caller_address(contract_address, MEMBER_1());
    dispatcher.settle_balance(group_id);
    stop_cheat_caller_address(contract_address);

    // 4. Close group
    start_cheat_caller_address(contract_address, CREATOR());
    dispatcher.close_group(group_id);

    // 5. Verify final state
    let final_group = dispatcher.get_group(group_id);
    assert(final_group.status == GroupStatus::Closed.into(), 'Should be closed');
    assert(dispatcher.is_group_settled(group_id), 'Should be settled');

    stop_cheat_caller_address(contract_address);
}

fn test_balance_multiple_expenses() {
    let (dispatcher, contract_address, _) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Lagos Beach Trip', EMOJI());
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

#[test]
fn test_complex_settlement_scenario() {
    let (dispatcher, contract_address, erc20_dispatcher) = __setup__();

    // Create Lagos Beach Trip scenario: 4 members
    start_cheat_caller_address(contract_address, CREATOR()); // Tolu
    let group_id = dispatcher.create_group('Lagos Beach Trip', EMOJI());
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
fn test_lagos_beach_trip_complex_settlement() {
    let (dispatcher, contract_address, erc20_dispatcher) = __setup__();

    // Create Lagos Beach Trip scenario: 4 members (Tolu, Ife, Chika, Sarah)
    start_cheat_caller_address(contract_address, CREATOR()); // Tolu
    let group_id = dispatcher.create_group('Lagos Beach Trip', EMOJI());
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
fn test_settlement_with_remainder_handling() {
    // Test odd amounts that don't divide evenly
    let (dispatcher, contract_address, erc20_dispatcher) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Remainder Test', EMOJI());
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
fn test_proportional_distribution_math() {
    let (dispatcher, contract_address, erc20_dispatcher) = __setup__();

    // Create complex scenario: 3 creditors with different amounts owed
    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Complex Test', EMOJI());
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
fn test_close_group_after_full_settlement() {
    let (dispatcher, contract_address, erc20_dispatcher) = __setup__();

    // Create group and add expense
    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Settlement Test', EMOJI());
    dispatcher.add_member(group_id, MEMBER_1());
    dispatcher.add_expense(group_id, usd_to_cents(20), "Test expense");
    stop_cheat_caller_address(contract_address);

    // Get member1's debt
    let member1_balance = dispatcher.get_user_balance(MEMBER_1(), group_id);
    let debt_amount: felt252 = (-member1_balance).try_into().unwrap();

    // Member1 settles their balance
    start_cheat_caller_address(erc20_dispatcher.contract_address, MEMBER_1());
    erc20_dispatcher.approve(contract_address, debt_amount.into());
    stop_cheat_caller_address(erc20_dispatcher.contract_address);

    start_cheat_caller_address(contract_address, MEMBER_1());
    dispatcher.settle_balance(group_id);
    stop_cheat_caller_address(contract_address);

    // Verify group is settled
    assert(dispatcher.is_group_settled(group_id), 'Group should be settled');

    // Creator should now be able to close the group
    start_cheat_caller_address(contract_address, CREATOR());
    dispatcher.close_group(group_id);

    let closed_group = dispatcher.get_group(group_id);
    assert(closed_group.status == GroupStatus::Closed.into(), 'Group should be closed');
    stop_cheat_caller_address(contract_address);
}
