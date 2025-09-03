use broke_together::constant::USDC_TOKEN;
use broke_together::interface::{IBrokeTogetherDispatcher, IBrokeTogetherDispatcherTrait};
use openzeppelin_token::erc20::interface::{IERC20Dispatcher, IERC20DispatcherTrait};
use snforge_std::{
    ContractClassTrait, DeclareResultTrait, declare, start_cheat_block_timestamp_global,
    start_cheat_caller_address, stop_cheat_caller_address,
};
use starknet::ContractAddress;


fn CREATOR() -> ContractAddress {
    'creator'.try_into().unwrap()
}

fn MEMBER_1() -> ContractAddress {
    'member1'.try_into().unwrap()
}

fn MEMBER_2() -> ContractAddress {
    'member2'.try_into().unwrap()
}

fn NON_CREATOR() -> ContractAddress {
    'non_creator'.try_into().unwrap()
}

fn OWNER() -> ContractAddress {
    'owner'.try_into().unwrap()
}

fn usd_to_cents(usd_amount: u256) -> u256 {
    usd_amount * 100 // Convert $25.50 to 2550 cents
}

fn __setup__() -> (IBrokeTogetherDispatcher, ContractAddress, IERC20Dispatcher) {
    let (erc20_dispatcher, erc20_address) = deploy_mock_token();
    let contract = declare("BrokeTogether").unwrap().contract_class();
    let mut call_data = array![];
    erc20_dispatcher.serialize(ref call_data);
    let (contract_address, _) = contract.deploy(@call_data).unwrap();
    let dispatcher = IBrokeTogetherDispatcher { contract_address };

    start_cheat_caller_address(erc20_address, OWNER());
    erc20_dispatcher.transfer(CREATOR(), 1_000_000_000);
    erc20_dispatcher.transfer(MEMBER_1(), 1_000_000_000);
    erc20_dispatcher.transfer(MEMBER_2(), 1_000_000_000);

    start_cheat_block_timestamp_global(1000);
    (dispatcher, contract_address, erc20_dispatcher)
}

fn deploy_mock_token() -> (IERC20Dispatcher, ContractAddress) {
    let contract = declare("MyToken").unwrap().contract_class();
    let mut call_data = array![];
    OWNER().serialize(ref call_data);
    let (contract_address, _) = contract.deploy(@call_data).unwrap();
    let dispatcher = IERC20Dispatcher { contract_address };

    (dispatcher, contract_address)
}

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

    println!("Creator balance: {}", creator_balance);
    println!("Member1 balance: {}", member1_balance);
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
fn test_withdraw_balance_success() {
    let (dispatcher, contract_address, erc20_dispatcher) = __setup__();

    // Create group and add expense so CREATOR is owed money
    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Lagos Beach Trip');
    dispatcher.add_member(group_id, MEMBER_1());
    dispatcher.add_expense(group_id, 2000, "Test expense");
    stop_cheat_caller_address(contract_address);

    // MEMBER_1 settles first (puts money in contract)
    let member1_balance = dispatcher.get_user_balance(MEMBER_1(), group_id);
    let debt_amount: felt252 = (-member1_balance).try_into().unwrap();

    start_cheat_caller_address(erc20_dispatcher.contract_address, MEMBER_1());
    erc20_dispatcher.approve(contract_address, debt_amount.into());
    stop_cheat_caller_address(erc20_dispatcher.contract_address);

    start_cheat_caller_address(contract_address, MEMBER_1());
    dispatcher.settle_balance(group_id);
    stop_cheat_caller_address(contract_address);

    // Now CREATOR can withdraw
    let creator_balance = dispatcher.get_user_balance(CREATOR(), group_id);
    let owed_amount: felt252 = creator_balance.into();

    start_cheat_caller_address(contract_address, CREATOR());
    let withdrawn_amount = dispatcher.withdraw_balance(group_id);
    stop_cheat_caller_address(contract_address);

    // Verify withdrawal
    assert!(withdrawn_amount == owed_amount.into(), "Withdrawn amount should match owed");

    let new_creator_balance = dispatcher.get_user_balance(CREATOR(), group_id);
    assert(new_creator_balance == 0, 'Creator balance should be zero');
}

#[test]
#[should_panic(expected: ('No balance to withdraw',))]
fn test_withdraw_balance_no_credit() {
    let (dispatcher, contract_address, _) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Lagos Beach Trip');
    dispatcher.add_member(group_id, MEMBER_1());

    // Add expense so MEMBER_1 owes money (negative balance)
    dispatcher.add_expense(group_id, 2000, "Test expense");
    stop_cheat_caller_address(contract_address);

    // MEMBER_1 tries to withdraw but has negative balance
    start_cheat_caller_address(contract_address, MEMBER_1());
    dispatcher.withdraw_balance(group_id);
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

    println!("debt_amount: {}", debt_amount);

    // MEMBER_1 settles
    start_cheat_caller_address(erc20_dispatcher.contract_address, MEMBER_1());
    erc20_dispatcher.approve(contract_address, debt_amount.into());
    stop_cheat_caller_address(erc20_dispatcher.contract_address);

    start_cheat_caller_address(contract_address, MEMBER_1());
    dispatcher.settle_balance(group_id);
    stop_cheat_caller_address(contract_address);

    // CREATOR withdraws
    start_cheat_caller_address(contract_address, CREATOR());
    dispatcher.withdraw_balance(group_id);
    stop_cheat_caller_address(contract_address);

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

    println!("Tolu balance: {}", tolu_balance); // Should be +$25
    println!("Ife balance: {}", ife_balance); // Should be -$15
    println!("Chika balance: {}", chika_balance); // Should be -$15  
    println!("Sarah balance: {}", sarah_balance); // Should be +$5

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
fn test_withdraw_before_anyone_settles() {
    let (dispatcher, contract_address, erc20_dispatcher) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Test Group');
    dispatcher.add_member(group_id, MEMBER_1());
    dispatcher.add_expense(group_id, 1000, "Test");

    println!("contract balance: {}", erc20_dispatcher.balance_of(contract_address));

    // CREATOR is owed money, but no one has settled yet
    // Contract has no USDC to pay out
    dispatcher.withdraw_balance(group_id);
    stop_cheat_caller_address(contract_address);
}
