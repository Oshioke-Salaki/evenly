use starknet::ContractAddress;

pub const USDC_TOKEN_MAINNET: felt252 =
    0x053c91253bc9682c04929ca02ed00b3e423f6710d2ee7e0d5ebb06f3ecf368a8;

// Used to convert cents to USDC wei: cents * USDC_SCALE / 100
pub const USDC_SCALE: u64 = 1_000_000; // 10^6
