use broke_together::interface::{IBrokeTogetherDispatcher, IBrokeTogetherDispatcherTrait};
use openzeppelin_token::erc20::interface::{IERC20Dispatcher, IERC20DispatcherTrait};
use snforge_std::{
    ContractClassTrait, DeclareResultTrait, declare, start_cheat_block_timestamp_global,
    start_cheat_caller_address, stop_cheat_caller_address,
};
use starknet::ContractAddress;

pub fn CREATOR() -> ContractAddress {
    'creator'.try_into().unwrap()
}

pub fn MEMBER_1() -> ContractAddress {
    'member1'.try_into().unwrap()
}

pub fn MEMBER_2() -> ContractAddress {
    'member2'.try_into().unwrap()
}

pub fn NON_CREATOR() -> ContractAddress {
    'non_creator'.try_into().unwrap()
}

pub fn OWNER() -> ContractAddress {
    'owner'.try_into().unwrap()
}

pub fn usd_to_cents(usd_amount: u256) -> u256 {
    usd_amount * 100 // Convert $25.50 to 2550 cents
}

pub fn EMOJI() -> ByteArray {
    let e: ByteArray = "";
    e
}

pub fn __setup__() -> (IBrokeTogetherDispatcher, ContractAddress, IERC20Dispatcher) {
    let (erc20_dispatcher, erc20_address) = deploy_mock_USDC_token();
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

pub fn deploy_mock_token() -> (IERC20Dispatcher, ContractAddress) {
    let contract = declare("MyToken").unwrap().contract_class();
    let mut call_data = array![];
    OWNER().serialize(ref call_data);
    let (contract_address, _) = contract.deploy(@call_data).unwrap();
    let dispatcher = IERC20Dispatcher { contract_address };

    (dispatcher, contract_address)
}

pub fn deploy_mock_USDC_token() -> (IERC20Dispatcher, ContractAddress) {
    let contract = declare("MockUSDC").unwrap().contract_class();
    let mut call_data = array![];
    OWNER().serialize(ref call_data);
    let (contract_address, _) = contract.deploy(@call_data).unwrap();
    let dispatcher = IERC20Dispatcher { contract_address };

    (dispatcher, contract_address)
}

pub fn get_u256(value: i128) -> u256 {
    if value > 0 {
        let felt: felt252 = value.into();
        return felt.into();
    } else {
        let felt: felt252 = (-value).into();
        return felt.into();
    }
}

