use broke_together::interface::{IBrokeTogetherDispatcher, IBrokeTogetherDispatcherTrait};
use snforge_std::{start_cheat_caller_address, stop_cheat_caller_address};
use starknet::ContractAddress;
use super::test_utils::{CREATOR, EMOJI, MEMBER_1, MEMBER_2, NON_CREATOR, __setup__};

// USERNAME REGISTRATION TESTS

#[test]
fn test_register_username_success() {
    let (dispatcher, contract_address, _) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    dispatcher.register_username('@tolu_lagos');
    stop_cheat_caller_address(contract_address);

    // Verify username is registered
    let resolved_address = dispatcher.get_address_by_username('@tolu_lagos');
    assert!(resolved_address == CREATOR(), "Username should resolve to creator");

    // Verify reverse lookup
    let username = dispatcher.get_username_by_address(CREATOR());
    assert!(username == '@tolu_lagos', "Address should resolve to username");
}

#[test]
#[should_panic(expected: ('Username cannot be empty',))]
fn test_register_empty_username() {
    let (dispatcher, contract_address, _) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    dispatcher.register_username('');
    stop_cheat_caller_address(contract_address);
}

#[test]
#[should_panic(expected: ('Username cannot be empty',))]
fn test_register_zero_username() {
    let (dispatcher, contract_address, _) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    dispatcher.register_username(0);
    stop_cheat_caller_address(contract_address);
}

#[test]
#[should_panic(expected: ('Username taken',))]
fn test_register_duplicate_username() {
    let (dispatcher, contract_address, _) = __setup__();

    // First user registers username
    start_cheat_caller_address(contract_address, CREATOR());
    dispatcher.register_username('@tolu_lagos');
    stop_cheat_caller_address(contract_address);

    // Second user tries same username - should fail
    start_cheat_caller_address(contract_address, MEMBER_1());
    dispatcher.register_username('@tolu_lagos');
    stop_cheat_caller_address(contract_address);
}

#[test]
#[should_panic(expected: ('Already has username',))]
fn test_register_second_username_same_address() {
    let (dispatcher, contract_address, _) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    dispatcher.register_username('@tolu_lagos');

    // Try to register another username with same address
    dispatcher.register_username('@tolu_dev');
    stop_cheat_caller_address(contract_address);
}

#[test]
fn test_multiple_users_register_different_usernames() {
    let (dispatcher, contract_address, _) = __setup__();

    // User 1 registers
    start_cheat_caller_address(contract_address, CREATOR());
    dispatcher.register_username('@tolu_lagos');
    stop_cheat_caller_address(contract_address);

    // User 2 registers different username
    start_cheat_caller_address(contract_address, MEMBER_1());
    dispatcher.register_username('@ife_dev');
    stop_cheat_caller_address(contract_address);

    // User 3 registers different username
    start_cheat_caller_address(contract_address, MEMBER_2());
    dispatcher.register_username('@chika_crypto');
    stop_cheat_caller_address(contract_address);

    // Verify all registrations
    assert(dispatcher.get_address_by_username('@tolu_lagos') == CREATOR(), 'Tolu username wrong');
    assert(dispatcher.get_address_by_username('@ife_dev') == MEMBER_1(), 'Ife username wrong');
    assert(
        dispatcher.get_address_by_username('@chika_crypto') == MEMBER_2(), 'Chika username wrong',
    );

    // Verify reverse lookups
    assert(
        dispatcher.get_username_by_address(CREATOR()) == '@tolu_lagos',
        'Creator reverse lookup wrong',
    );
    assert(
        dispatcher.get_username_by_address(MEMBER_1()) == '@ife_dev',
        'Member1 reverse lookup wrong',
    );
    assert(
        dispatcher.get_username_by_address(MEMBER_2()) == '@chika_crypto',
        'Member2 reverse lookup wrong',
    );
}

// USERNAME RESOLUTION TESTS

#[test]
fn test_get_address_by_username_success() {
    let (dispatcher, contract_address, _) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    dispatcher.register_username('@test_user');
    stop_cheat_caller_address(contract_address);

    let resolved_address = dispatcher.get_address_by_username('@test_user');
    assert!(resolved_address == CREATOR(), "Should resolve to correct address");
}

#[test]
fn test_get_address_by_username_not_found_returns_zero() {
    let (dispatcher, _contract_address, _) = __setup__();

    // Try to get address for unregistered username
    let resolved_address = dispatcher.get_address_by_username('@nonexistent');
    let zero_address: ContractAddress = 0.try_into().unwrap();
    assert(resolved_address == zero_address, 'Should return zero address');
}

#[test]
fn test_get_username_by_address_success() {
    let (dispatcher, contract_address, _) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    dispatcher.register_username('@reverse_test');
    stop_cheat_caller_address(contract_address);

    let username = dispatcher.get_username_by_address(CREATOR());
    assert(username == '@reverse_test', 'Should return correct username');
}

#[test]
fn test_get_username_by_address_not_registered_returns_zero() {
    let (dispatcher, _contract_address, _) = __setup__();

    // Try to get username for address that hasn't registered
    let username = dispatcher.get_username_by_address(NON_CREATOR());
    assert!(username == 0, "Should return zero for unregistered address");
}

// USERNAME AVAILABILITY TESTS

#[test]
fn test_check_username_availability_free() {
    let (dispatcher, _contract_address, _) = __setup__();

    // Check if username is available (should return zero address)
    let address = dispatcher.get_address_by_username('@available_username');
    let zero_address: ContractAddress = 0.try_into().unwrap();
    assert(address == zero_address, 'Username should be available');
}

#[test]
fn test_check_username_availability_taken() {
    let (dispatcher, contract_address, _) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    dispatcher.register_username('@taken_username');
    stop_cheat_caller_address(contract_address);

    // Check if username is taken (should return non-zero address)
    let address = dispatcher.get_address_by_username('@taken_username');
    let zero_address: ContractAddress = 0.try_into().unwrap();
    assert(address != zero_address, 'Username should be taken');
    assert!(address == CREATOR(), "Should return correct owner address");
}

// ADD MEMBER BY USERNAME TESTS

#[test]
fn test_add_member_by_username_success() {
    let (dispatcher, contract_address, _) = __setup__();

    // Register username
    start_cheat_caller_address(contract_address, MEMBER_1());
    dispatcher.register_username('@member_username');
    stop_cheat_caller_address(contract_address);

    // Create group and add member by username
    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Username Test Group', EMOJI());
    dispatcher.add_member_by_username(group_id, '@member_username');
    stop_cheat_caller_address(contract_address);

    // Verify member was added
    assert(dispatcher.is_group_member(group_id, MEMBER_1()), 'Member should be added to group');

    let members = dispatcher.get_group_members(group_id);
    assert(members.len() == 2, 'Should have 2 members'); // creator + added member
}

#[test]
#[should_panic(expected: ('Username not found',))]
fn test_add_member_by_username_not_registered() {
    let (dispatcher, contract_address, _) = __setup__();

    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Username Test Group', EMOJI());

    // Try to add member with unregistered username
    dispatcher.add_member_by_username(group_id, '@unregistered_user');
    stop_cheat_caller_address(contract_address);
}

#[test]
#[should_panic(expected: ('Only creator can add members',))]
fn test_add_member_by_username_non_creator() {
    let (dispatcher, contract_address, _) = __setup__();

    // Register username
    start_cheat_caller_address(contract_address, MEMBER_1());
    dispatcher.register_username('@member_username');
    stop_cheat_caller_address(contract_address);

    // Create group
    start_cheat_caller_address(contract_address, CREATOR());
    let group_id = dispatcher.create_group('Username Test Group', EMOJI());
    stop_cheat_caller_address(contract_address);

    // Try to add member as non-creator
    start_cheat_caller_address(contract_address, NON_CREATOR());
    dispatcher.add_member_by_username(group_id, '@member_username');
    stop_cheat_caller_address(contract_address);
}

#[test]
#[should_panic(expected: ('Already a member',))]
fn test_add_member_by_username_already_member() {
    let (dispatcher, contract_address, _) = __setup__();

    // Register username for creator
    start_cheat_caller_address(contract_address, CREATOR());
    dispatcher.register_username('@creator_username');
    let group_id = dispatcher.create_group('Username Test Group', EMOJI());

    // Try to add creator again by username (creator is auto-added)
    dispatcher.add_member_by_username(group_id, '@creator_username');
    stop_cheat_caller_address(contract_address);
}
