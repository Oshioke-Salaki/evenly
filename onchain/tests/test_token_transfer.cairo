use broke_together::interface::{IBrokeTogetherDispatcher, IBrokeTogetherDispatcherTrait};
use broke_together::utils::i129::{i129, i129Trait};
use core::num::traits::Zero;
use openzeppelin_token::erc20::interface::{IERC20Dispatcher, IERC20DispatcherTrait};
use snforge_std::{
    start_cheat_block_timestamp_global, start_cheat_caller_address, stop_cheat_caller_address,
};
use starknet::ContractAddress;
use super::test_utils::{
    CREATOR, EMOJI, MEMBER_1, MEMBER_2, NON_CREATOR, OWNER, __setup__, assert_balance_eq,
    get_debt_amount,
};

#[test]
fn test_settle_balance_with_token_transfer_verification() {
    let (dispatcher, contract_address, erc20_dispatcher) = __setup__();

    // Create group with 2 members
    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Token Transfer Test', EMOJI());
    dispatcher.add_member(group_id, MEMBER_1());

    // CREATOR pays $20, so MEMBER_1 owes $10
    dispatcher.add_expense(group_id, 2000, "Test expense");
    stop_cheat_caller_address(contract_address);

    // Check initial ERC20 token balances
    let creator_initial_tokens = erc20_dispatcher.balance_of(CREATOR());
    let member1_initial_tokens = erc20_dispatcher.balance_of(MEMBER_1());

    // Get contract balances for verification
    let member1_balance = dispatcher.get_user_balance(MEMBER_1(), group_id);
    let creator_balance = dispatcher.get_user_balance(CREATOR(), group_id);
    let debt_amount = get_debt_amount(member1_balance);

    // MEMBER_1 approves and settles their balance
    start_cheat_caller_address(erc20_dispatcher.contract_address, MEMBER_1());
    erc20_dispatcher.approve(contract_address, debt_amount);
    stop_cheat_caller_address(erc20_dispatcher.contract_address);

    start_cheat_caller_address(contract_address, MEMBER_1());
    let settled_amount = dispatcher.settle_balance(group_id);
    stop_cheat_caller_address(contract_address);

    // Check token balances AFTER settlement
    let creator_final_tokens = erc20_dispatcher.balance_of(CREATOR());
    let member1_final_tokens = erc20_dispatcher.balance_of(MEMBER_1());

    // VERIFY ACTUAL TOKEN TRANSFERS HAPPENED
    let creator_token_increase = creator_final_tokens - creator_initial_tokens;
    let member1_token_decrease = member1_initial_tokens - member1_final_tokens;

    // Assert that actual tokens were transferred correctly
    assert!(
        creator_token_increase == debt_amount, "Creator should receive exact debt amount in tokens",
    );
    assert!(
        member1_token_decrease == debt_amount, "Member1 should pay exact debt amount in tokens",
    );
    assert!(settled_amount == debt_amount, "Settled amount should match debt");

    // Verify contract balances are also updated
    let new_member1_balance = dispatcher.get_user_balance(MEMBER_1(), group_id);
    let new_creator_balance = dispatcher.get_user_balance(CREATOR(), group_id);

    assert!(new_member1_balance.is_zero(), "Member1 contract balance should be zero");
    assert!(new_creator_balance.is_zero(), "Creator contract balance should be zero");
}

#[test]
fn test_lagos_beach_trip_with_token_verification() {
    let (dispatcher, contract_address, erc20_dispatcher) = __setup__();

    // Create the full Lagos Beach Trip scenario
    start_cheat_caller_address(contract_address, CREATOR()); // Tolu
    let group_id = dispatcher.create_group('Lagos Beach Trip Tokens', EMOJI());
    dispatcher.add_member(group_id, MEMBER_1()); // Ife  
    dispatcher.add_member(group_id, MEMBER_2()); // Chika
    dispatcher.add_member(group_id, NON_CREATOR()); // Sarah

    // Record everyone's initial token balances
    let tolu_initial = erc20_dispatcher.balance_of(CREATOR());
    let ife_initial = erc20_dispatcher.balance_of(MEMBER_1());
    let chika_initial = erc20_dispatcher.balance_of(MEMBER_2());
    let sarah_initial = erc20_dispatcher.balance_of(NON_CREATOR());

    // Tolu pays $40 for Airbnb
    dispatcher.add_expense(group_id, 4000, "Airbnb for 2 nights");
    stop_cheat_caller_address(contract_address);

    // Sarah pays $20 for Uber
    start_cheat_caller_address(contract_address, NON_CREATOR());
    dispatcher.add_expense(group_id, 2000, "Uber rides");
    stop_cheat_caller_address(contract_address);

    // Ife settles her debt ($15)
    let ife_balance = dispatcher.get_user_balance(MEMBER_1(), group_id);
    let ife_debt = get_debt_amount(ife_balance);

    start_cheat_caller_address(erc20_dispatcher.contract_address, MEMBER_1());
    erc20_dispatcher.approve(contract_address, ife_debt);
    stop_cheat_caller_address(erc20_dispatcher.contract_address);

    start_cheat_caller_address(contract_address, MEMBER_1());
    dispatcher.settle_balance(group_id);
    stop_cheat_caller_address(contract_address);

    // Chika settles her debt ($15)
    let chika_balance = dispatcher.get_user_balance(MEMBER_2(), group_id);
    let chika_debt = get_debt_amount(chika_balance);

    start_cheat_caller_address(erc20_dispatcher.contract_address, MEMBER_2());
    erc20_dispatcher.approve(contract_address, chika_debt);
    stop_cheat_caller_address(erc20_dispatcher.contract_address);

    start_cheat_caller_address(contract_address, MEMBER_2());
    dispatcher.settle_balance(group_id);
    stop_cheat_caller_address(contract_address);

    // Check final token balances
    let tolu_final = erc20_dispatcher.balance_of(CREATOR());
    let ife_final = erc20_dispatcher.balance_of(MEMBER_1());
    let chika_final = erc20_dispatcher.balance_of(MEMBER_2());
    let sarah_final = erc20_dispatcher.balance_of(NON_CREATOR());

    // Calculate net token changes
    let tolu_net_change = tolu_final - tolu_initial;
    let ife_net_change = ife_initial - ife_final; // Amount paid out
    let chika_net_change = chika_initial - chika_final; // Amount paid out
    let sarah_net_change = sarah_final - sarah_initial;

    // Verify the math: Tolu should have net +$25, Sarah +$5, others should have paid $15 each
    let expected_tolu_gain = 25_000_000_u256; // +$25 in USDC wei
    let expected_ife_loss = 15_000_000_u256; // -$15 in USDC wei  
    let expected_chika_loss = 15_000_000_u256; // -$15 in USDC wei
    let expected_sarah_gain = 5_000_000_u256; // +$5 in USDC wei

    assert(tolu_net_change == expected_tolu_gain, 'Tolu token change incorrect');
    assert(ife_net_change == expected_ife_loss, 'Ife token change incorrect');
    assert(chika_net_change == expected_chika_loss, 'Chika token change incorrect');
    assert(sarah_net_change == expected_sarah_gain, 'Sarah token change incorrect');

    // Verify all balances sum to zero (conservation of tokens within the group)
    assert!(
        tolu_net_change + sarah_net_change == ife_net_change + chika_net_change,
        "Token changes should sum to zero",
    );

    // Verify group is settled
    assert(dispatcher.is_group_settled(group_id), 'Group should be fully settled');
}

#[test]
fn test_proportional_distribution_token_transfers() {
    let (dispatcher, contract_address, erc20_dispatcher) = __setup__();

    // Create 3-person group for proportional testing
    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Proportional Token Test', EMOJI());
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
    // Total owed before settlement: creator_balance + member1_balance
    let creator_credit: u256 = creator_balance.try_into().unwrap();
    let member1_credit: u256 = member1_balance.try_into().unwrap();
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
