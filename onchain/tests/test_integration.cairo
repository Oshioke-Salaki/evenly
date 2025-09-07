use broke_together::constant::USDC_SCALE;
use broke_together::interface::{IBrokeTogetherDispatcher, IBrokeTogetherDispatcherTrait};
use broke_together::types::GroupStatus;
use broke_together::utils::i129::{i129, i129Trait};
use core::num::traits::Zero;
use openzeppelin_token::erc20::interface::{IERC20Dispatcher, IERC20DispatcherTrait};
use snforge_std::{start_cheat_caller_address, stop_cheat_caller_address};
use starknet::ContractAddress;
use super::test_utils::{
    CREATOR, EMOJI, MEMBER_1, MEMBER_2, NON_CREATOR, __setup__, assert_balance_eq, get_debt_amount,
    usd_to_cents,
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

    let group = dispatcher.get_group(group_id);
    assert(group.total_expenses == 0, 'wrong total_expenses');

    // Add expenses
    dispatcher.add_expense(group_id, 4000, "Airbnb for 2 nights");
    stop_cheat_caller_address(contract_address);

    let group = dispatcher.get_group(group_id);
    assert(group.total_expenses == 4000, 'total_expenses should be 4000');

    start_cheat_caller_address(contract_address, NON_CREATOR());
    dispatcher.add_expense(group_id, 2000, "Uber rides");
    stop_cheat_caller_address(contract_address);

    let group = dispatcher.get_group(group_id);
    assert(group.total_expenses == 6000, 'total_expenses should be 6000');

    // Settle all debts
    // Ife settles
    let ife_balance = dispatcher.get_user_balance(MEMBER_1(), group_id);
    let ife_debt = get_debt_amount(ife_balance);

    start_cheat_caller_address(erc20_dispatcher.contract_address, MEMBER_1());
    erc20_dispatcher.approve(contract_address, ife_debt);
    stop_cheat_caller_address(erc20_dispatcher.contract_address);

    start_cheat_caller_address(contract_address, MEMBER_1());
    dispatcher.settle_balance(group_id);
    stop_cheat_caller_address(contract_address);

    // Chika settles
    let chika_balance = dispatcher.get_user_balance(MEMBER_2(), group_id);
    let chika_debt = get_debt_amount(chika_balance);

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

    let group = dispatcher.get_group(group_id);
    assert!(group.total_expenses == 6000, "final total_expenses should still be 6000");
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

    let group = dispatcher.get_group(group_id);
    assert(group.total_expenses == 0, 'wrong total_expenses');

    // Check initial global debt state (should be zero)
    assert!(dispatcher.get_user_total_debt(CREATOR()) == 0, "Initial debt should be zero");
    assert!(dispatcher.get_user_total_credit(CREATOR()) == 0, "Initial credit should be zero");

    // Tolu pays $40 for Airbnb
    dispatcher.add_expense(group_id, 4000, "Airbnb for 2 nights");
    stop_cheat_caller_address(contract_address);

    let group = dispatcher.get_group(group_id);
    assert(group.total_expenses == 4000, 'total_expenses should be 4000');

    // Check global debt after first expense
    let tolu_global_credit_after_airbnb = dispatcher.get_user_total_credit(CREATOR());
    assert!(tolu_global_credit_after_airbnb == 30_000_000, "Tolu should have $30 global credit");

    let ife_global_debt_after_airbnb = dispatcher.get_user_total_debt(MEMBER_1());
    assert!(ife_global_debt_after_airbnb == 10_000_000, "Ife should have $10 global debt");

    // Sarah pays $20 for Uber
    start_cheat_caller_address(contract_address, NON_CREATOR());
    dispatcher.add_expense(group_id, 2000, "Uber rides");
    stop_cheat_caller_address(contract_address);

    let group = dispatcher.get_group(group_id);
    assert(group.total_expenses == 6000, 'total_expenses should be 6000');

    // Check final balances after both expenses
    let tolu_balance = dispatcher.get_user_balance(CREATOR(), group_id);
    let ife_balance = dispatcher.get_user_balance(MEMBER_1(), group_id);
    let chika_balance = dispatcher.get_user_balance(MEMBER_2(), group_id);
    let sarah_balance = dispatcher.get_user_balance(NON_CREATOR(), group_id);

    // Verify expected amounts (in USDC wei)
    assert_balance_eq(tolu_balance, 25_000_000, false, 'Tolu balance incorrect'); // +$25
    assert_balance_eq(ife_balance, 15_000_000, true, 'Ife balance incorrect'); // -$15
    assert_balance_eq(chika_balance, 15_000_000, true, 'Chika balance incorrect'); // -$15
    assert_balance_eq(sarah_balance, 5_000_000, false, 'Sarah balance incorrect'); // +$5

    // Verify global debt tracking after both expenses
    let tolu_global_credit = dispatcher.get_user_total_credit(CREATOR());
    let tolu_global_debt = dispatcher.get_user_total_debt(CREATOR());
    assert!(tolu_global_credit == 25_000_000, "Tolu global credit should be $25");
    assert!(tolu_global_debt == 0, "Tolu global debt should be $0");

    let ife_global_credit = dispatcher.get_user_total_credit(MEMBER_1());
    let ife_global_debt = dispatcher.get_user_total_debt(MEMBER_1());
    assert!(ife_global_credit == 0, "Ife global credit should be $0");
    assert!(ife_global_debt == 15_000_000, "Ife global debt should be $15");

    let sarah_global_credit = dispatcher.get_user_total_credit(NON_CREATOR());
    let sarah_global_debt = dispatcher.get_user_total_debt(NON_CREATOR());
    assert!(sarah_global_credit == 5_000_000, "Sarah global credit should be $5");
    assert!(sarah_global_debt == 0, "Sarah global debt should be $0");

    // Check net global balances
    let tolu_net = dispatcher.get_user_net_balance_global(CREATOR());
    let ife_net = dispatcher.get_user_net_balance_global(MEMBER_1());
    let sarah_net = dispatcher.get_user_net_balance_global(NON_CREATOR());

    assert_balance_eq(tolu_net, 25_000_000, false, 'Tolu net balance wrong');
    assert_balance_eq(ife_net, 15_000_000, true, 'Ife net balance wrong');
    assert_balance_eq(sarah_net, 5_000_000, false, 'Sarah net balance wrong');

    // Group should not be settled yet
    assert!(!dispatcher.is_group_settled(group_id), "Group should not be settled initially");

    // Ife settles her $15 debt
    let ife_debt = get_debt_amount(ife_balance);

    start_cheat_caller_address(erc20_dispatcher.contract_address, MEMBER_1());
    erc20_dispatcher.approve(contract_address, ife_debt);
    stop_cheat_caller_address(erc20_dispatcher.contract_address);

    start_cheat_caller_address(contract_address, MEMBER_1());
    dispatcher.settle_balance(group_id);
    stop_cheat_caller_address(contract_address);

    // Check balances after Ife's settlement
    let ife_after_settlement = dispatcher.get_user_balance(MEMBER_1(), group_id);
    assert!(ife_after_settlement.is_zero(), "Ife should have zero balance after settlement");

    // Verify global debt updated after settlement
    let ife_global_debt_after_settlement = dispatcher.get_user_total_debt(MEMBER_1());
    let ife_global_credit_after_settlement = dispatcher.get_user_total_credit(MEMBER_1());
    assert!(
        ife_global_debt_after_settlement == 0, "Ife global debt should be zero after settlement",
    );
    assert!(
        ife_global_credit_after_settlement == 0,
        "Ife global credit should be zero after settlement",
    );

    let ife_net_after_settlement = dispatcher.get_user_net_balance_global(MEMBER_1());
    assert!(ife_net_after_settlement.is_zero(), "Ife net balance should be zero after settlement");

    // Chika settles her $15 debt
    let chika_debt = get_debt_amount(chika_balance);

    start_cheat_caller_address(erc20_dispatcher.contract_address, MEMBER_2());
    erc20_dispatcher.approve(contract_address, chika_debt);
    stop_cheat_caller_address(erc20_dispatcher.contract_address);

    start_cheat_caller_address(contract_address, MEMBER_2());
    dispatcher.settle_balance(group_id);
    stop_cheat_caller_address(contract_address);

    // Check final balances - everyone should have zero
    let final_tolu = dispatcher.get_user_balance(CREATOR(), group_id);
    let final_ife = dispatcher.get_user_balance(MEMBER_1(), group_id);
    let final_chika = dispatcher.get_user_balance(MEMBER_2(), group_id);
    let final_sarah = dispatcher.get_user_balance(NON_CREATOR(), group_id);

    assert(final_tolu.is_zero(), 'Tolu should have zero balance');
    assert(final_ife.is_zero(), 'Ife should have zero balance');
    assert(final_chika.is_zero(), 'Chika should have zero balance');
    assert(final_sarah.is_zero(), 'Sarah should have zero balance');

    // Verify all global debts are zero after full settlement
    assert!(
        dispatcher.get_user_total_debt(CREATOR()) == 0, "Tolu final global debt should be zero",
    );
    assert!(
        dispatcher.get_user_total_credit(CREATOR()) == 0, "Tolu final global credit should be zero",
    );
    assert!(
        dispatcher.get_user_total_debt(MEMBER_1()) == 0, "Ife final global debt should be zero",
    );
    assert!(
        dispatcher.get_user_total_credit(MEMBER_1()) == 0, "Ife final global credit should be zero",
    );
    assert!(
        dispatcher.get_user_total_debt(MEMBER_2()) == 0, "Chika final global debt should be zero",
    );
    assert!(
        dispatcher.get_user_total_credit(MEMBER_2()) == 0,
        "Chika final global credit should be zero",
    );
    assert!(
        dispatcher.get_user_total_debt(NON_CREATOR()) == 0,
        "Sarah final global debt should be zero",
    );
    assert!(
        dispatcher.get_user_total_credit(NON_CREATOR()) == 0,
        "Sarah final global credit should be zero",
    );

    // Group should be fully settled
    assert(dispatcher.is_group_settled(group_id), 'Group should be fully settled');

    let group = dispatcher.get_group(group_id);
    assert(group.total_expenses == 6000, 'final expenses != 6000');
}

#[test]
fn test_proportional_distribution_math() {
    let (dispatcher, contract_address, erc20_dispatcher) = __setup__();

    // Create 3-person group for proportional testing
    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Proportional Test', EMOJI());
    dispatcher.add_member(group_id, MEMBER_1());
    dispatcher.add_member(group_id, MEMBER_2());

    // CREATOR pays $30, creates $10 debt for each other member
    dispatcher.add_expense(group_id, 3000, "Creator expense");
    stop_cheat_caller_address(contract_address);

    // MEMBER_1 pays $60, creates different balance distribution
    start_cheat_caller_address(contract_address, MEMBER_1());
    dispatcher.add_expense(group_id, 6000, "Member1 big expense");
    stop_cheat_caller_address(contract_address);

    // Check balances before settlement
    let creator_balance = dispatcher.get_user_balance(CREATOR(), group_id);
    let member1_balance = dispatcher.get_user_balance(MEMBER_1(), group_id);
    let member2_balance = dispatcher.get_user_balance(MEMBER_2(), group_id);

    // Record initial token balances for all parties
    let creator_initial_tokens = erc20_dispatcher.balance_of(CREATOR());
    let member1_initial_tokens = erc20_dispatcher.balance_of(MEMBER_1());
    let member2_initial_tokens = erc20_dispatcher.balance_of(MEMBER_2());

    // MEMBER_2 settles their debt (should distribute proportionally to Creator and Member1)
    let member2_debt = get_debt_amount(member2_balance);

    start_cheat_caller_address(erc20_dispatcher.contract_address, MEMBER_2());
    erc20_dispatcher.approve(contract_address, member2_debt);
    stop_cheat_caller_address(erc20_dispatcher.contract_address);

    start_cheat_caller_address(contract_address, MEMBER_2());
    dispatcher.settle_balance(group_id);
    stop_cheat_caller_address(contract_address);

    // Record final token balances
    let creator_final_tokens = erc20_dispatcher.balance_of(CREATOR());
    let member1_final_tokens = erc20_dispatcher.balance_of(MEMBER_1());
    let member2_final_tokens = erc20_dispatcher.balance_of(MEMBER_2());

    // Calculate actual token changes
    let creator_received = creator_final_tokens - creator_initial_tokens;
    let member1_received = member1_final_tokens - member1_initial_tokens;
    let member2_paid = member2_initial_tokens - member2_final_tokens;

    // Verify proportional distribution math
    let creator_credit = creator_balance.try_into().unwrap();
    let member1_credit = member1_balance.try_into().unwrap();
    let total_owed: u256 = creator_credit + member1_credit;

    let expected_creator_share = creator_credit * member2_debt / total_owed;
    let expected_member1_share = member1_credit * member2_debt / total_owed;

    // Assert token transfers match expected proportional distribution
    assert(creator_received == expected_creator_share, 'Creator token share incorrect');
    assert(member1_received == expected_member1_share, 'Member1 token share incorrect');
    assert!(member2_paid == member2_debt, "Member2 should pay exact debt amount");

    // Verify total tokens transferred equals debt paid
    assert!(
        creator_received + member1_received == member2_paid,
        "Total distributed should equal total paid",
    );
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
    let member1_balance = dispatcher.get_user_balance(MEMBER_1(), group_id);
    let debt = get_debt_amount(member1_balance);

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

#[test]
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

    assert_balance_eq(creator_balance, 10_000_000, false, 'Creator should be owed $10');
    assert_balance_eq(member1_balance, 10_000_000, true, 'Member1 should owe $10');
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
    // Check if total is zero (conservation)
    let total_positive = if tolu_balance.is_positive() {
        tolu_balance.try_into().unwrap()
    } else {
        0_u256
    }
        + if sarah_balance.is_positive() {
            sarah_balance.try_into().unwrap()
        } else {
            0_u256
        };
    let total_negative = if ife_balance.is_negative() {
        get_debt_amount(ife_balance)
    } else {
        0_u256
    }
        + if chika_balance.is_negative() {
            get_debt_amount(chika_balance)
        } else {
            0_u256
        };

    assert(total_positive == total_negative, 'Balances should sum to zero');

    // Group should not be settled yet
    assert!(!dispatcher.is_group_settled(group_id), "Group should not be settled initially");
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
    let debt_amount = get_debt_amount(member1_balance);

    start_cheat_caller_address(erc20_dispatcher.contract_address, MEMBER_1());
    erc20_dispatcher.approve(contract_address, debt_amount);
    stop_cheat_caller_address(erc20_dispatcher.contract_address);

    start_cheat_caller_address(contract_address, MEMBER_1());
    dispatcher.settle_balance(group_id);
    stop_cheat_caller_address(contract_address);

    // Verify no dust amounts or failed transactions
    let new_member1_balance = dispatcher.get_user_balance(MEMBER_1(), group_id);
    assert!(new_member1_balance.is_zero(), "Settlement should handle remainder");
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
    let debt_amount = get_debt_amount(member1_balance);

    // Member1 settles their balance
    start_cheat_caller_address(erc20_dispatcher.contract_address, MEMBER_1());
    erc20_dispatcher.approve(contract_address, debt_amount);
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
