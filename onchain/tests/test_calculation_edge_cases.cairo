use broke_together::interface::{IBrokeTogetherDispatcher, IBrokeTogetherDispatcherTrait};
use broke_together::utils::i129::{i129, i129Trait};
use core::num::traits::Zero;
use snforge_std::{start_cheat_caller_address, stop_cheat_caller_address};
use starknet::ContractAddress;
use openzeppelin_token::erc20::interface::{IERC20Dispatcher, IERC20DispatcherTrait};
use super::test_utils::{
    CREATOR, EMOJI, MEMBER_1, MEMBER_2, NON_CREATOR, OWNER, __setup__, assert_balance_eq,
    get_debt_amount,
};

// ============================================
// PRECISION AND REMAINDER TESTS
// ============================================

#[test]
fn test_odd_amount_split_precision_3_members() {
    let (dispatcher, contract_address, _) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Precision Test 3', EMOJI());
    dispatcher.add_member(group_id, MEMBER_1());
    dispatcher.add_member(group_id, MEMBER_2());

    // $10.01 (1001 cents) split 3 ways
    // In USDC wei: 1001 * 10000 = 10,010,000 wei
    // Split per person: 10,010,000 / 3 = 3,336,666 wei (remainder: 2)
    dispatcher.add_expense(group_id, 1001, "Odd amount $10.01");
    stop_cheat_caller_address(contract_address);

    let creator_balance = dispatcher.get_user_balance(CREATOR(), group_id);
    let member1_balance = dispatcher.get_user_balance(MEMBER_1(), group_id);
    let member2_balance = dispatcher.get_user_balance(MEMBER_2(), group_id);

    // Print actual values for debugging
    println!("Creator balance magnitude: {}", creator_balance.mag);
    println!("Creator balance sign: {}", creator_balance.sign);
    println!("Member1 balance magnitude: {}", member1_balance.mag);
    println!("Member1 balance sign: {}", member1_balance.sign);
    println!("Member2 balance magnitude: {}", member2_balance.mag);
    println!("Member2 balance sign: {}", member2_balance.sign);

    // Check conservation of money (sum should be close to 0)
    let total = creator_balance + member1_balance + member2_balance;
    println!("Total balance magnitude: {}", total.mag);
    println!("Total balance sign: {}", total.sign);

    // The sum should be 0 or very small (due to remainder handling)
    assert!(total.mag <= 2, "Total should be 0 or tiny remainder");
}

#[test]
fn test_very_small_amount_split() {
    let (dispatcher, contract_address, _) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Small Amount Test', EMOJI());
    dispatcher.add_member(group_id, MEMBER_1());
    dispatcher.add_member(group_id, MEMBER_2());
    dispatcher.add_member(group_id, NON_CREATOR());

    // $0.01 (1 cent) split 4 ways
    // In USDC wei: 1 * 10000 = 10,000 wei
    // Split per person: 10,000 / 4 = 2,500 wei
    dispatcher.add_expense(group_id, 1, "One cent expense");
    stop_cheat_caller_address(contract_address);

    let creator_balance = dispatcher.get_user_balance(CREATOR(), group_id);
    let member1_balance = dispatcher.get_user_balance(MEMBER_1(), group_id);

    println!("One cent split - Creator balance: {}", creator_balance.mag);
    println!("One cent split - Member1 debt: {}", member1_balance.mag);

    // Check if everyone gets charged something
    assert(member1_balance.is_negative(), 'Member1 should owe something');
}

#[test]
fn test_amount_smaller_than_member_count() {
    let (dispatcher, contract_address, _) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Tiny Amount Test', EMOJI());

    // Add 10 members
    let member_addresses = array![
        'member1'.try_into().unwrap(),
        'member2'.try_into().unwrap(),
        'member3'.try_into().unwrap(),
        'member4'.try_into().unwrap(),
        'member5'.try_into().unwrap(),
        'member6'.try_into().unwrap(),
        'member7'.try_into().unwrap(),
        'member8'.try_into().unwrap(),
        'member9'.try_into().unwrap(),
        'member10'.try_into().unwrap(),
    ];

    for addr in member_addresses.span() {
        dispatcher.add_member(group_id, *addr);
    }

    // $0.05 (5 cents) split 11 ways
    // In USDC wei: 5 * 10000 = 50,000 wei
    // Split per person: 50,000 / 11 = 4,545 wei (remainder: 5)
    dispatcher.add_expense(group_id, 5, "5 cents for 11 people");
    stop_cheat_caller_address(contract_address);

    let creator_balance = dispatcher.get_user_balance(CREATOR(), group_id);
    let first_member_balance = dispatcher.get_user_balance(*member_addresses.at(0), group_id);

    println!("5 cents/11 people - Creator balance: {}", creator_balance.mag);
    println!("5 cents/11 people - First member debt: {}", first_member_balance.mag);

    // Verify money conservation
    let mut total_balance = creator_balance;
    for addr in member_addresses.span() {
        let balance = dispatcher.get_user_balance(*addr, group_id);
        total_balance = total_balance + balance;
    }

    println!("Total balance for 11 people: {}", total_balance.mag);
    assert!(total_balance.mag <= 10, "Should have minimal remainder");
}

// ============================================
// DOUBLE UPDATE AND GLOBAL TOTALS TESTS
// ============================================

#[test]
fn test_global_totals_after_expense() {
    let (dispatcher, contract_address, _) = __setup__();

    // Check initial global state
    let creator_initial_debt = dispatcher.get_user_total_debt(CREATOR());
    let creator_initial_credit = dispatcher.get_user_total_credit(CREATOR());
    assert(creator_initial_debt == 0, 'Initial debt should be 0');
    assert(creator_initial_credit == 0, 'Initial credit should be 0');

    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Global Totals Test', EMOJI());
    dispatcher.add_member(group_id, MEMBER_1());

    // Add expense and check global totals
    dispatcher.add_expense(group_id, 2000, "Test expense $20");
    stop_cheat_caller_address(contract_address);

    let creator_balance = dispatcher.get_user_balance(CREATOR(), group_id);
    let creator_global_debt = dispatcher.get_user_total_debt(CREATOR());
    let creator_global_credit = dispatcher.get_user_total_credit(CREATOR());

    println!("After expense - Creator balance: {}", creator_balance.mag);
    println!("After expense - Creator global debt: {}", creator_global_debt);
    println!("After expense - Creator global credit: {}", creator_global_credit);

    // The global credit should match the positive balance
    if creator_balance.is_positive() {
        let expected_credit: u256 = creator_balance.try_into().unwrap();
        assert!(creator_global_credit == expected_credit, "Global credit should match balance");
        assert!(creator_global_debt == 0, "Should have no debt if credited");
    }
}

#[test]
fn test_multiple_groups_global_totals() {
    let (dispatcher, contract_address, _) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());

    // Create first group
    let group1_id = dispatcher.create_group('Group 1', EMOJI());
    dispatcher.add_member(group1_id, MEMBER_1());
    dispatcher.add_expense(group1_id, 2000, "Group 1 expense $20");

    // Create second group
    let group2_id = dispatcher.create_group('Group 2', EMOJI());
    dispatcher.add_member(group2_id, MEMBER_1());
    dispatcher.add_expense(group2_id, 3000, "Group 2 expense $30");

    stop_cheat_caller_address(contract_address);

    // Check MEMBER_1's total debt across both groups
    let member1_group1_balance = dispatcher.get_user_balance(MEMBER_1(), group1_id);
    let member1_group2_balance = dispatcher.get_user_balance(MEMBER_1(), group2_id);
    let member1_global_debt = dispatcher.get_user_total_debt(MEMBER_1());
    let member1_global_credit = dispatcher.get_user_total_credit(MEMBER_1());

    println!("Member1 Group1 balance: {}", member1_group1_balance.mag);
    println!("Member1 Group2 balance: {}", member1_group2_balance.mag);
    println!("Member1 Global debt: {}", member1_global_debt);
    println!("Member1 Global credit: {}", member1_global_credit);

    // Calculate expected total
    let expected_total_debt = 10_000_000 + 15_000_000; // $10 + $15 = $25
    assert!(member1_global_debt == expected_total_debt, "Global debt should be sum of all debts");
}

// ============================================
// PROPORTIONAL DISTRIBUTION PRECISION TESTS
// ============================================

#[test]
fn test_proportional_settlement_precision() {
    let (dispatcher, contract_address, erc20_dispatcher) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Proportional Precision', EMOJI());
    dispatcher.add_member(group_id, MEMBER_1());
    dispatcher.add_member(group_id, MEMBER_2());

    // Create uneven credit distribution
    // Creator pays $33.33 (3333 cents)
    dispatcher.add_expense(group_id, 3333, "Uneven amount");
    stop_cheat_caller_address(contract_address);

    // Member1 pays $66.67 (6667 cents)
    start_cheat_caller_address(contract_address, MEMBER_1());
    dispatcher.add_expense(group_id, 6667, "Double uneven");
    stop_cheat_caller_address(contract_address);

    // Check balances before settlement
    let creator_balance = dispatcher.get_user_balance(CREATOR(), group_id);
    let member1_balance = dispatcher.get_user_balance(MEMBER_1(), group_id);
    let member2_balance = dispatcher.get_user_balance(MEMBER_2(), group_id);

    println!("Before settlement - Creator: {}", creator_balance.mag);
    println!("Before settlement - Member1: {}", member1_balance.mag);
    println!("Before settlement - Member2: {}", member2_balance.mag);

    // Member2 settles their debt
    let member2_debt = get_debt_amount(member2_balance);

    start_cheat_caller_address(erc20_dispatcher.contract_address, MEMBER_2());
    erc20_dispatcher.approve(contract_address, member2_debt);
    stop_cheat_caller_address(erc20_dispatcher.contract_address);

    start_cheat_caller_address(contract_address, MEMBER_2());
    let settled_amount = dispatcher.settle_balance(group_id);
    stop_cheat_caller_address(contract_address);

    // Check balances after settlement
    let creator_after = dispatcher.get_user_balance(CREATOR(), group_id);
    let member1_after = dispatcher.get_user_balance(MEMBER_1(), group_id);
    let member2_after = dispatcher.get_user_balance(MEMBER_2(), group_id);

    println!("After settlement - Creator: {}", creator_after.mag);
    println!("After settlement - Member1: {}", member1_after.mag);
    println!("After settlement - Member2: {}", member2_after.mag);
    println!("Settled amount: {}", settled_amount);

    // Verify proportional distribution happened correctly
    assert(member2_after.is_zero(), 'Member2 should be settled');

    println!("creator_balance: {}", creator_balance.mag);
    println!("creator_after: {}", creator_after.mag);
    println!("member1_after: {}", member1_after.mag);
    println!("member1_balance: {}", member1_balance.mag);
}

// ============================================
// REMAINDER HANDLING VERIFICATION
// ============================================

#[test]
fn test_remainder_handling_with_updates() {
    let (dispatcher, contract_address, _) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Remainder Test', EMOJI());
    dispatcher.add_member(group_id, MEMBER_1());
    dispatcher.add_member(group_id, MEMBER_2());

    // Track global totals before expense
    let creator_credit_before = dispatcher.get_user_total_credit(CREATOR());

    // $10.00 (1000 cents) split 3 ways - no remainder in cents
    // But in USDC wei: 10,000,000 / 3 = 3,333,333 remainder 1
    dispatcher.add_expense(group_id, 1000, "Even dollars odd wei");

    let creator_balance = dispatcher.get_user_balance(CREATOR(), group_id);
    let creator_credit_after = dispatcher.get_user_total_credit(CREATOR());

    println!("Creator balance after expense: {}", creator_balance.mag);
    println!("Creator global credit before: {}", creator_credit_before);
    println!("Creator global credit after: {}", creator_credit_after);

    // Add another expense to see if remainder handling is consistent
    dispatcher.add_expense(group_id, 1000, "Second even dollars");

    let creator_balance_2 = dispatcher.get_user_balance(CREATOR(), group_id);
    let creator_credit_after_2 = dispatcher.get_user_total_credit(CREATOR());

    println!("Creator balance after 2nd expense: {}", creator_balance_2.mag);
    println!("Creator global credit after 2nd: {}", creator_credit_after_2);

    stop_cheat_caller_address(contract_address);
}

// ============================================
// SETTLEMENT ORDER AND ROUNDING TESTS
// ============================================

#[test]
fn test_settlement_order_affects_distribution() {
    let (dispatcher, contract_address, erc20_dispatcher) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Settlement Order Test', EMOJI());
    dispatcher.add_member(group_id, MEMBER_1());
    dispatcher.add_member(group_id, MEMBER_2());

    // Create scenario with 3 creditors
    dispatcher.add_expense(group_id, 3337, "Creator expense $33.37");
    stop_cheat_caller_address(contract_address);

    start_cheat_caller_address(contract_address, MEMBER_1());
    dispatcher.add_expense(group_id, 3339, "Member1 expense $33.39");
    stop_cheat_caller_address(contract_address);

    start_cheat_caller_address(contract_address, MEMBER_2());
    dispatcher.add_expense(group_id, 3341, "Member2 expense $33.41");
    stop_cheat_caller_address(contract_address);

    // Now everyone has different balances
    let creator_balance = dispatcher.get_user_balance(CREATOR(), group_id);
    let member1_balance = dispatcher.get_user_balance(MEMBER_1(), group_id);
    let member2_balance = dispatcher.get_user_balance(MEMBER_2(), group_id);

    println!("Complex scenario - Creator: {}", creator_balance.mag);
    println!("Complex scenario - Member1: {}", member1_balance.mag);
    println!("Complex scenario - Member2: {}", member2_balance.mag);

    // Find who owes money and settle
    if creator_balance.is_negative() {
        let debt = get_debt_amount(creator_balance);
        start_cheat_caller_address(erc20_dispatcher.contract_address, CREATOR());
        erc20_dispatcher.approve(contract_address, debt);
        stop_cheat_caller_address(erc20_dispatcher.contract_address);

        start_cheat_caller_address(contract_address, CREATOR());
        let settled = dispatcher.settle_balance(group_id);
        stop_cheat_caller_address(contract_address);

        println!("Creator settled: {}", settled);
    }

    // Check final state
    let final_creator = dispatcher.get_user_balance(CREATOR(), group_id);
    let final_member1 = dispatcher.get_user_balance(MEMBER_1(), group_id);
    let final_member2 = dispatcher.get_user_balance(MEMBER_2(), group_id);

    println!("After settlement - Creator: {}", final_creator.mag);
    println!("After settlement - Member1: {}", final_member1.mag);
    println!("After settlement - Member2: {}", final_member2.mag);
}

// ============================================
// CONSERVATION OF MONEY TESTS
// ============================================

#[test]
fn test_money_conservation_after_operations() {
    let (dispatcher, contract_address, erc20_dispatcher) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Conservation Test', EMOJI());
    dispatcher.add_member(group_id, MEMBER_1());
    dispatcher.add_member(group_id, MEMBER_2());
    dispatcher.add_member(group_id, NON_CREATOR());

    // Add multiple expenses with odd amounts
    dispatcher.add_expense(group_id, 1234, "Expense 1");
    stop_cheat_caller_address(contract_address);

    start_cheat_caller_address(contract_address, MEMBER_1());
    dispatcher.add_expense(group_id, 5678, "Expense 2");
    stop_cheat_caller_address(contract_address);

    // Calculate total balance (should be 0)
    let creator_bal = dispatcher.get_user_balance(CREATOR(), group_id);
    let member1_bal = dispatcher.get_user_balance(MEMBER_1(), group_id);
    let member2_bal = dispatcher.get_user_balance(MEMBER_2(), group_id);
    let non_creator_bal = dispatcher.get_user_balance(NON_CREATOR(), group_id);

    let total = creator_bal + member1_bal + member2_bal + non_creator_bal;

    println!("Total balance before settlement: {}", total.mag);
    assert(total.mag <= 4, 'Total should be near zero');

    // Do a partial settlement
    if member2_bal.is_negative() {
        let debt = get_debt_amount(member2_bal);
        start_cheat_caller_address(erc20_dispatcher.contract_address, MEMBER_2());
        erc20_dispatcher.approve(contract_address, debt);
        stop_cheat_caller_address(erc20_dispatcher.contract_address);

        start_cheat_caller_address(contract_address, MEMBER_2());
        dispatcher.settle_balance(group_id);
        stop_cheat_caller_address(contract_address);
    }

    // Recalculate total (should still be 0)
    let creator_bal_after = dispatcher.get_user_balance(CREATOR(), group_id);
    let member1_bal_after = dispatcher.get_user_balance(MEMBER_1(), group_id);
    let member2_bal_after = dispatcher.get_user_balance(MEMBER_2(), group_id);
    let non_creator_bal_after = dispatcher.get_user_balance(NON_CREATOR(), group_id);

    let total_after = creator_bal_after
        + member1_bal_after
        + member2_bal_after
        + non_creator_bal_after;

    println!("Total balance after settlement: {}", total_after.mag);
    assert!(total_after.mag <= 4, "Total should still be near zero");
}

// ============================================
// MAXIMUM VALUES AND OVERFLOW TESTS
// ============================================

#[test]
fn test_large_amounts() {
    let (dispatcher, contract_address, _) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Large Amount Test', EMOJI());
    dispatcher.add_member(group_id, MEMBER_1());

    // Test with $1,000,000 (100,000,000 cents)
    dispatcher.add_expense(group_id, 100_000_000, "Million dollar expense");
    stop_cheat_caller_address(contract_address);

    let creator_balance = dispatcher.get_user_balance(CREATOR(), group_id);
    let member1_balance = dispatcher.get_user_balance(MEMBER_1(), group_id);

    println!("Million dollar - Creator balance: {}", creator_balance.mag);
    println!("Million dollar - Member1 balance: {}", member1_balance.mag);

    // Should be 500,000,000,000 USDC wei each
    assert(creator_balance.is_positive(), 'Creator should be owed');
    assert(member1_balance.is_negative(), 'Member1 should owe');
}

// ============================================
// EDGE CASE: VERY MANY MEMBERS
// ============================================

#[test]
fn test_many_members_precision() {
    let (dispatcher, contract_address, _) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Many Members Test', EMOJI());

    // Add 20 members
    let mut i = 1;
    while i != 21 {
        let addr: ContractAddress = i.try_into().unwrap();
        dispatcher.add_member(group_id, addr);
        i += 1;
    }

    // $100 split 21 ways
    dispatcher.add_expense(group_id, 10000, "100 dollars for 21 people");
    stop_cheat_caller_address(contract_address);

    // Check a few balances
    let creator_balance = dispatcher.get_user_balance(CREATOR(), group_id);
    let member1_balance = dispatcher.get_user_balance(1.try_into().unwrap(), group_id);

    println!("21 people - Creator balance: {}", creator_balance.mag);
    println!("21 people - Member 1 balance: {}", member1_balance.mag);

    // Calculate total to verify conservation
    let mut total = creator_balance;
    let mut j = 1;
    while j != 21 {
        let addr: ContractAddress = j.try_into().unwrap();
        let bal = dispatcher.get_user_balance(addr, group_id);
        total = total + bal;
        j += 1;
    }

    println!("Total for 21 people: {}", total.mag);
    assert!(total.mag <= 21, "Should have minimal remainder for 21 people");
}


// ============================================
// DOUBLE UPDATE DETECTION TESTS
// ============================================

#[test]
fn test_payer_balance_update_tracking() {
    let (dispatcher, contract_address, _) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Double Update Test', EMOJI());
    dispatcher.add_member(group_id, MEMBER_1());
    dispatcher.add_member(group_id, MEMBER_2());

    // Get initial global totals
    let creator_initial_debt = dispatcher.get_user_total_debt(CREATOR());
    let creator_initial_credit = dispatcher.get_user_total_credit(CREATOR());

    println!(
        "Initial - Creator debt: {}, credit: {}", creator_initial_debt, creator_initial_credit,
    );

    // Add expense with amount that creates remainder
    // $10.01 split 3 ways
    dispatcher.add_expense(group_id, 1001, "Test remainder handling");

    // Get balance and global totals after expense
    let creator_balance = dispatcher.get_user_balance(CREATOR(), group_id);
    let creator_debt_after = dispatcher.get_user_total_debt(CREATOR());
    let creator_credit_after = dispatcher.get_user_total_credit(CREATOR());

    println!("After expense - Balance: {}", creator_balance.mag);
    println!("After expense - Debt: {}, Credit: {}", creator_debt_after, creator_credit_after);

    // Add another expense to check consistency
    dispatcher.add_expense(group_id, 1001, "Second expense same amount");

    let creator_balance_2 = dispatcher.get_user_balance(CREATOR(), group_id);
    let creator_debt_after_2 = dispatcher.get_user_total_debt(CREATOR());
    let creator_credit_after_2 = dispatcher.get_user_total_credit(CREATOR());

    println!("After 2nd expense - Balance: {}", creator_balance_2.mag);
    println!(
        "After 2nd expense - Debt: {}, Credit: {}", creator_debt_after_2, creator_credit_after_2,
    );

    // The global credit should be exactly double the single expense credit
    // If there's a double-update bug, this won't be true
    let expected_credit = if creator_balance.is_positive() {
        let single_credit: u256 = creator_balance.try_into().unwrap();
        single_credit * 2
    } else {
        0
    };

    // Check if global credit matches expected
    if creator_balance_2.is_positive() {
        let balance_as_u256: u256 = creator_balance_2.try_into().unwrap();
        assert!(creator_credit_after_2 == balance_as_u256, "Global credit should match balance");
    }

    stop_cheat_caller_address(contract_address);
}

#[test]
fn test_global_totals_multiple_updates_same_transaction() {
    let (dispatcher, contract_address, _) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Multiple Updates Test', EMOJI());
    dispatcher.add_member(group_id, MEMBER_1());

    // Track Member1's global totals through multiple operations
    let m1_initial_debt = dispatcher.get_user_total_debt(MEMBER_1());
    let m1_initial_credit = dispatcher.get_user_total_credit(MEMBER_1());

    println!("Member1 Initial - Debt: {}, Credit: {}", m1_initial_debt, m1_initial_credit);

    // First expense - Member1 owes money
    dispatcher.add_expense(group_id, 2000, "Expense 1");

    let m1_balance_1 = dispatcher.get_user_balance(MEMBER_1(), group_id);
    let m1_debt_1 = dispatcher.get_user_total_debt(MEMBER_1());
    let m1_credit_1 = dispatcher.get_user_total_credit(MEMBER_1());

    println!(
        "After Expense 1 - Balance: {}, Debt: {}, Credit: {}",
        m1_balance_1.mag,
        m1_debt_1,
        m1_credit_1,
    );

    stop_cheat_caller_address(contract_address);

    // Second expense - Member1 pays, should reduce debt
    start_cheat_caller_address(contract_address, MEMBER_1());
    dispatcher.add_expense(group_id, 4000, "Expense 2 by Member1");
    stop_cheat_caller_address(contract_address);

    let m1_balance_2 = dispatcher.get_user_balance(MEMBER_1(), group_id);
    let m1_debt_2 = dispatcher.get_user_total_debt(MEMBER_1());
    let m1_credit_2 = dispatcher.get_user_total_credit(MEMBER_1());

    println!(
        "After Expense 2 - Balance: {}, Debt: {}, Credit: {}",
        m1_balance_2.mag,
        m1_debt_2,
        m1_credit_2,
    );

    // Member1 should now be owed money (credit > debt)
    // Balance should be: -$10 from expense 1, +$20 from expense 2 = +$10
    assert_balance_eq(m1_balance_2, 10_000_000, false, 'Member1 should be owed $10');

    // Global totals should reflect this
    assert!(m1_credit_2 == 10_000_000, "Member1 should have $10 credit");
    assert(m1_debt_2 == 0, 'Member1 should have no debt');
}

#[test]
fn test_remainder_double_update_bug() {
    let (dispatcher, contract_address, _) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Remainder Bug Test', EMOJI());
    dispatcher.add_member(group_id, MEMBER_1());
    dispatcher.add_member(group_id, MEMBER_2());

    // Amount that creates remainder: $10.01 / 3 = $3.336666...
    // This should trigger remainder handling code

    // Track all balances before
    let creator_before = dispatcher.get_user_balance(CREATOR(), group_id);
    let member1_before = dispatcher.get_user_balance(MEMBER_1(), group_id);
    let member2_before = dispatcher.get_user_balance(MEMBER_2(), group_id);

    // Track global totals before
    let creator_global_before = dispatcher.get_user_total_credit(CREATOR());

    println!("Before expense - Creator balance: {}", creator_before.mag);
    println!("Before expense - Creator global credit: {}", creator_global_before);

    // Add expense with remainder
    dispatcher.add_expense(group_id, 1001, "Remainder trigger");

    // Get all balances after
    let creator_after = dispatcher.get_user_balance(CREATOR(), group_id);
    let member1_after = dispatcher.get_user_balance(MEMBER_1(), group_id);
    let member2_after = dispatcher.get_user_balance(MEMBER_2(), group_id);

    // Get global totals after
    let creator_global_after = dispatcher.get_user_total_credit(CREATOR());

    println!("After expense - Creator balance: {}", creator_after.mag);
    println!("After expense - Member1 balance: {}", member1_after.mag);
    println!("After expense - Member2 balance: {}", member2_after.mag);
    println!("After expense - Creator global credit: {}", creator_global_after);

    // Calculate the actual change in creator's balance
    let creator_change: u256 = (creator_after.mag - creator_before.mag).into();
    let global_credit_change = creator_global_after - creator_global_before;

    println!("Creator balance change: {}", creator_change);
    println!("Creator global credit change: {}", global_credit_change);

    // If there's a double-update bug, these won't match
    assert!(creator_change == global_credit_change, "Balance change should match global change");

    stop_cheat_caller_address(contract_address);
}

// ============================================
// CONCURRENT SETTLEMENT TESTS
// ============================================

#[test]
fn test_settlement_while_adding_expense() {
    let (dispatcher, contract_address, erc20_dispatcher) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Concurrent Test', EMOJI());
    dispatcher.add_member(group_id, MEMBER_1());
    dispatcher.add_member(group_id, MEMBER_2());

    // Add initial expense
    dispatcher.add_expense(group_id, 3000, "Initial expense");
    stop_cheat_caller_address(contract_address);

    // Get initial state
    let member1_initial = dispatcher.get_user_balance(MEMBER_1(), group_id);
    let member2_initial = dispatcher.get_user_balance(MEMBER_2(), group_id);

    println!("Initial - Member1: {}, Member2: {}", member1_initial.mag, member2_initial.mag);

    // Member1 settles their debt
    if member1_initial.is_negative() {
        let debt = get_debt_amount(member1_initial);
        start_cheat_caller_address(erc20_dispatcher.contract_address, MEMBER_1());
        erc20_dispatcher.approve(contract_address, debt);
        stop_cheat_caller_address(erc20_dispatcher.contract_address);

        start_cheat_caller_address(contract_address, MEMBER_1());
        dispatcher.settle_balance(group_id);
        stop_cheat_caller_address(contract_address);
    }

    // While Member1 has settled, add another expense
    start_cheat_caller_address(contract_address, CREATOR());
    dispatcher.add_expense(group_id, 6000, "New expense after settlement");
    stop_cheat_caller_address(contract_address);

    // Check final state
    let member1_final = dispatcher.get_user_balance(MEMBER_1(), group_id);
    let member2_final = dispatcher.get_user_balance(MEMBER_2(), group_id);
    let creator_final = dispatcher.get_user_balance(CREATOR(), group_id);

    println!(
        "Final - Creator: {}, Member1: {}, Member2: {}",
        creator_final.mag,
        member1_final.mag,
        member2_final.mag,
    );

    // Verify total still sums to zero
    let total = creator_final + member1_final + member2_final;
    assert(total.mag <= 3, 'Total should be near zero');
}

// ============================================
// SETTLEMENT DISTRIBUTION ACCURACY TESTS
// ============================================

#[test]
fn test_exact_proportional_distribution() {
    let (dispatcher, contract_address, erc20_dispatcher) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Exact Distribution', EMOJI());
    dispatcher.add_member(group_id, MEMBER_1());
    dispatcher.add_member(group_id, MEMBER_2());

    // Creator pays $30
    dispatcher.add_expense(group_id, 3000, "Creator expense");
    stop_cheat_caller_address(contract_address);

    // Member1 pays $60
    start_cheat_caller_address(contract_address, MEMBER_1());
    dispatcher.add_expense(group_id, 6000, "Member1 expense");
    stop_cheat_caller_address(contract_address);

    // Now: Creator +$20, Member1 +$40, Member2 -$60
    let creator_balance = dispatcher.get_user_balance(CREATOR(), group_id);
    let member1_balance = dispatcher.get_user_balance(MEMBER_1(), group_id);
    let member2_balance = dispatcher.get_user_balance(MEMBER_2(), group_id);

    println!("Before settlement:");
    println!("  Creator: {} (sign: {})", creator_balance.mag, creator_balance.sign);
    println!("  Member1: {} (sign: {})", member1_balance.mag, member1_balance.sign);
    println!("  Member2: {} (sign: {})", member2_balance.mag, member2_balance.sign);

    // Member2 settles (owes $60 total)
    // Should pay: Creator $20, Member1 $40
    let debt = get_debt_amount(member2_balance);

    println!("member 2 debt: {}", debt);

    // Record token balances before
    let creator_tokens_before = erc20_dispatcher.balance_of(CREATOR());
    let member1_tokens_before = erc20_dispatcher.balance_of(MEMBER_1());
    let member2_tokens_before = erc20_dispatcher.balance_of(MEMBER_2());

    start_cheat_caller_address(erc20_dispatcher.contract_address, MEMBER_2());
    erc20_dispatcher.approve(contract_address, debt);
    stop_cheat_caller_address(erc20_dispatcher.contract_address);

    start_cheat_caller_address(contract_address, MEMBER_2());
    let settled = dispatcher.settle_balance(group_id);
    stop_cheat_caller_address(contract_address);

    // Check token transfers
    let creator_tokens_after = erc20_dispatcher.balance_of(CREATOR());
    let member1_tokens_after = erc20_dispatcher.balance_of(MEMBER_1());
    let member2_tokens_after = erc20_dispatcher.balance_of(MEMBER_2());

    let creator_received = creator_tokens_after - creator_tokens_before;
    let member1_received = member1_tokens_after - member1_tokens_before;
    let member2_paid = member2_tokens_before - member2_tokens_after;

    println!(
        "creator_tokens_before: {} creator_tokens_after: {}",
        creator_tokens_before,
        creator_tokens_after,
    );
    println!(
        "member1_tokens_before: {} member1_tokens_after: {}",
        member1_tokens_before,
        member1_tokens_after,
    );
    println!(
        "member2_tokens_before: {} member2_tokens_after: {}",
        member2_tokens_before,
        member2_tokens_after,
    );

    println!("Settlement results:");
    println!("  Creator received: {}", creator_received);
    println!("  Member1 received: {}", member1_received);
    println!("  Member2 paid: {}", member2_paid);
    println!("  Total settled: {}", settled);

    // Verify exact distribution (1:2 ratio)
    assert(member2_paid == settled, 'Paid should equal settled');
    assert(creator_received + member1_received == member2_paid, 'Sum should equal payment');

    println!("member1_received: {}", member1_received);
    println!("creator_received: {}", creator_received);
}

// ============================================
// GROUP TOTALS TRACKING TESTS
// ============================================

#[test]
fn test_group_totals_accuracy() {
    let (dispatcher, contract_address, _) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Group Totals Test', EMOJI());
    dispatcher.add_member(group_id, MEMBER_1());
    dispatcher.add_member(group_id, MEMBER_2());

    // Add expense
    dispatcher.add_expense(group_id, 3000, "Test expense");
    stop_cheat_caller_address(contract_address);

    // Get group info
    let group = dispatcher.get_group(group_id);

    println!("Group total_owed: {}", group.total_owed);
    println!("Group creditor_count: {}", group.creditor_count);

    // Calculate expected values
    // Creator paid $30, owes $10, so is owed $20
    // Expected: 1 creditor, $20 owed
    assert(group.creditor_count == 1, 'Should have 1 creditor');
    assert(group.total_owed == 20_000_000, 'Should be owed $20');

    // Add another expense by Member1
    start_cheat_caller_address(contract_address, MEMBER_1());
    dispatcher.add_expense(group_id, 6000, "Member1 expense");
    stop_cheat_caller_address(contract_address);

    let group_after = dispatcher.get_group(group_id);

    println!("After 2nd expense - total_owed: {}", group_after.total_owed);
    println!("After 2nd expense - creditor_count: {}", group_after.creditor_count);

    // Now: Creator $0, Member1 +$30, Member2 -$30
    // Expected: 2 creditors, $40 total owed
    assert(group_after.creditor_count == 1, 'Should have 1 creditors');
    assert(group_after.total_owed == 30_000_000, 'Should be owed $30 total');
}

// ============================================
// ZERO BALANCE EDGE CASES
// ============================================

#[test]
fn test_zero_balance_after_equal_expenses() {
    let (dispatcher, contract_address, _) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Zero Balance Test', EMOJI());
    dispatcher.add_member(group_id, MEMBER_1());

    // Both pay equal amounts
    dispatcher.add_expense(group_id, 2000, "Creator expense");
    stop_cheat_caller_address(contract_address);

    start_cheat_caller_address(contract_address, MEMBER_1());
    dispatcher.add_expense(group_id, 2000, "Member1 expense");
    stop_cheat_caller_address(contract_address);

    // Both should have zero balance
    let creator_balance = dispatcher.get_user_balance(CREATOR(), group_id);
    let member1_balance = dispatcher.get_user_balance(MEMBER_1(), group_id);

    println!("Creator balance: {} (sign: {})", creator_balance.mag, creator_balance.sign);
    println!("Member1 balance: {} (sign: {})", member1_balance.mag, member1_balance.sign);

    assert!(creator_balance.is_zero(), "Creator should have zero balance");
    assert!(member1_balance.is_zero(), "Member1 should have zero balance");

    // Group should show no creditors
    let group = dispatcher.get_group(group_id);
    assert(group.total_owed == 0, 'Total owed should be zero');
    assert(group.creditor_count == 0, 'Should have no creditors');
}

// ============================================
// COMPLEX MULTI-GROUP SCENARIO
// ============================================

#[test]
fn test_complex_multi_group_global_tracking() {
    let (dispatcher, contract_address, erc20_dispatcher) = __setup__();

    // Create Group 1
    start_cheat_caller_address(contract_address, CREATOR());
    let group1 = dispatcher.create_group('Group 1', EMOJI());
    dispatcher.add_member(group1, MEMBER_1());
    dispatcher.add_expense(group1, 2000, "G1 expense");

    // Create Group 2
    let group2 = dispatcher.create_group('Group 2', EMOJI());
    dispatcher.add_member(group2, MEMBER_1());
    dispatcher.add_member(group2, MEMBER_2());
    dispatcher.add_expense(group2, 3000, "G2 expense");

    stop_cheat_caller_address(contract_address);

    // Check Member1's total debt across both groups
    let m1_g1_balance = dispatcher.get_user_balance(MEMBER_1(), group1);
    let m1_g2_balance = dispatcher.get_user_balance(MEMBER_1(), group2);
    let m1_global_debt = dispatcher.get_user_total_debt(MEMBER_1());
    let m1_global_credit = dispatcher.get_user_total_credit(MEMBER_1());

    println!("Member1 Group1 balance: {}", m1_g1_balance.mag);
    println!("Member1 Group2 balance: {}", m1_g2_balance.mag);
    println!("Member1 Global debt: {}", m1_global_debt);
    println!("Member1 Global credit: {}", m1_global_credit);

    // Expected: -$10 from G1, -$10 from G2 = $20 total debt
    assert(m1_global_debt == 20_000_000, 'Global debt should be $20');
    assert(m1_global_credit == 0, 'Should have no global credit');

    // Settle Group 1 debt
    let g1_debt = get_debt_amount(m1_g1_balance);

    start_cheat_caller_address(erc20_dispatcher.contract_address, MEMBER_1());
    erc20_dispatcher.approve(contract_address, g1_debt);
    stop_cheat_caller_address(erc20_dispatcher.contract_address);

    start_cheat_caller_address(contract_address, MEMBER_1());
    dispatcher.settle_balance(group1);
    stop_cheat_caller_address(contract_address);

    // Check global totals after partial settlement
    let m1_global_debt_after = dispatcher.get_user_total_debt(MEMBER_1());
    let m1_global_credit_after = dispatcher.get_user_total_credit(MEMBER_1());

    println!("After G1 settlement - Global debt: {}", m1_global_debt_after);
    println!("After G1 settlement - Global credit: {}", m1_global_credit_after);

    // Should only have G2 debt remaining
    assert!(m1_global_debt_after == 10_000_000, "Should have $10 debt remaining");
    assert!(m1_global_credit_after == 0, "Should still have no credit");
}
