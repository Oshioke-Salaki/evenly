use starknet::ContractAddress;

#[starknet::interface]
pub trait IERC20<TContractState> {
    fn name(self: @TContractState) -> felt252;
    fn symbol(self: @TContractState) -> felt252;
    fn decimals(self: @TContractState) -> u8;
    fn total_supply(self: @TContractState) -> u256;
    fn totalSupply(self: @TContractState) -> u256;
    fn balance_of(self: @TContractState, account: ContractAddress) -> u256;
    fn balanceOf(self: @TContractState, account: ContractAddress) -> u256;
    fn allowance(self: @TContractState, owner: ContractAddress, spender: ContractAddress) -> u256;
    fn transfer(ref self: TContractState, recipient: ContractAddress, amount: u256) -> bool;
    fn transfer_from(
        ref self: TContractState, sender: ContractAddress, recipient: ContractAddress, amount: u256,
    ) -> bool;
    fn approve(ref self: TContractState, spender: ContractAddress, amount: u256) -> bool;
    fn increase_allowance(ref self: TContractState, spender: ContractAddress, added_value: u256);
    fn decrease_allowance(
        ref self: TContractState, spender: ContractAddress, subtracted_value: u256,
    );
}

#[starknet::interface]
trait MockUSDCTrait<TContractState> {
    fn faucet(ref self: TContractState, amount: u256);
    fn mint(ref self: TContractState, recipient: ContractAddress, amount: u256);
    fn owner(self: @TContractState) -> ContractAddress;
    fn dollars_to_wei(self: @TContractState, dollars: u256) -> u256;
    fn wei_to_dollars(self: @TContractState, wei_amount: u256) -> u256;
}

#[starknet::contract]
pub mod MockUSDC {
    use core::num::traits::Zero;
    use starknet::storage::{
        Map, StoragePathEntry, StoragePointerReadAccess, StoragePointerWriteAccess,
    };
    use starknet::{
        ContractAddress, contract_address_const, get_caller_address, get_contract_address,
    };

    #[storage]
    struct Storage {
        name: felt252,
        symbol: felt252,
        decimals: u8,
        total_supply: u256,
        balances: Map<ContractAddress, u256>,
        allowances: Map<(ContractAddress, ContractAddress), u256>,
        owner: ContractAddress,
    }

    #[event]
    #[derive(Drop, starknet::Event)]
    enum Event {
        Transfer: Transfer,
        Approval: Approval,
        TokensMinted: TokensMinted,
    }

    #[derive(Drop, starknet::Event)]
    struct Transfer {
        from: ContractAddress,
        to: ContractAddress,
        value: u256,
    }

    #[derive(Drop, starknet::Event)]
    struct Approval {
        owner: ContractAddress,
        spender: ContractAddress,
        value: u256,
    }

    #[derive(Drop, starknet::Event)]
    struct TokensMinted {
        #[key]
        recipient: ContractAddress,
        amount: u256,
        minter: ContractAddress,
    }

    #[constructor]
    fn constructor(ref self: ContractState, owner: ContractAddress) {
        // USDC parameters
        let name: felt252 = 'USD Coin (Testnet)';
        let symbol: felt252 = 'USDC';
        let decimals: u8 = 6; // Real USDC has 6 decimals

        // 1 Billion USDC with 6 decimals
        let initial_supply: u256 = 1_000_000_000_000_000; // 1B * 10^6

        self.name.write(name);
        self.symbol.write(symbol);
        self.decimals.write(decimals);
        self.owner.write(owner);

        assert(!owner.is_zero(), 'MockUSDC: mint to 0 address');
        self.total_supply.write(initial_supply);
        self.balances.entry(owner).write(initial_supply);

        self
            .emit(
                Event::Transfer(
                    Transfer {
                        from: contract_address_const::<0>(), to: owner, value: initial_supply,
                    },
                ),
            );

        self
            .emit(
                Event::TokensMinted(
                    TokensMinted { recipient: owner, amount: initial_supply, minter: owner },
                ),
            );
    }

    // Standard ERC20 Implementation
    #[abi(embed_v0)]
    impl IERC20Impl of super::IERC20<ContractState> {
        fn name(self: @ContractState) -> felt252 {
            self.name.read()
        }

        fn symbol(self: @ContractState) -> felt252 {
            self.symbol.read()
        }

        fn decimals(self: @ContractState) -> u8 {
            self.decimals.read()
        }

        fn total_supply(self: @ContractState) -> u256 {
            self.total_supply.read()
        }

        fn totalSupply(self: @ContractState) -> u256 {
            self.total_supply()
        }

        fn balance_of(self: @ContractState, account: ContractAddress) -> u256 {
            self.balances.entry(account).read()
        }

        fn balanceOf(self: @ContractState, account: ContractAddress) -> u256 {
            self.balance_of(account)
        }

        fn allowance(
            self: @ContractState, owner: ContractAddress, spender: ContractAddress,
        ) -> u256 {
            self.allowances.entry((owner, spender)).read()
        }

        fn transfer(ref self: ContractState, recipient: ContractAddress, amount: u256) -> bool {
            let sender = get_caller_address();
            self.transfer_helper(sender, recipient, amount);
            true
        }

        fn transfer_from(
            ref self: ContractState,
            sender: ContractAddress,
            recipient: ContractAddress,
            amount: u256,
        ) -> bool {
            let caller = get_caller_address();
            self.spend_allowance(sender, caller, amount);
            self.transfer_helper(sender, recipient, amount);
            true
        }

        fn approve(ref self: ContractState, spender: ContractAddress, amount: u256) -> bool {
            let caller = get_caller_address();
            self.approve_helper(caller, spender, amount);
            true
        }

        fn increase_allowance(
            ref self: ContractState, spender: ContractAddress, added_value: u256,
        ) {
            let caller = get_caller_address();
            self
                .approve_helper(
                    caller, spender, self.allowances.entry((caller, spender)).read() + added_value,
                );
        }

        fn decrease_allowance(
            ref self: ContractState, spender: ContractAddress, subtracted_value: u256,
        ) {
            let caller = get_caller_address();
            self
                .approve_helper(
                    caller,
                    spender,
                    self.allowances.entry((caller, spender)).read() - subtracted_value,
                );
        }
    }

    // Mock USDC Specific Functions
    #[abi(embed_v0)]
    impl MockUSDCImpl of super::MockUSDCTrait<ContractState> {
        /// Faucet function - anyone can mint up to 1000 USDC per call for testing
        fn faucet(ref self: ContractState, amount: u256) {
            let caller = get_caller_address();
            let max_faucet_amount = 1_000_000_000; // 1000 USDC (with 6 decimals)

            assert(amount > 0, 'Amount must be positive');
            assert(amount <= max_faucet_amount, 'Amount exceeds faucet limit');

            // Mint tokens
            self.total_supply.write(self.total_supply.read() + amount);
            self.balances.entry(caller).write(self.balances.entry(caller).read() + amount);

            self
                .emit(
                    Event::Transfer(
                        Transfer { from: contract_address_const::<0>(), to: caller, value: amount },
                    ),
                );

            self
                .emit(
                    Event::TokensMinted(TokensMinted { recipient: caller, amount, minter: caller }),
                );
        }

        /// Owner can mint unlimited amounts for testing scenarios
        fn mint(ref self: ContractState, recipient: ContractAddress, amount: u256) {
            let caller = get_caller_address();
            assert(caller == self.owner.read(), 'Only owner can mint');
            assert(amount > 0, 'Amount must be positive');
            assert(!recipient.is_zero(), 'MockUSDC: mint to 0 address');

            // Mint tokens
            self.total_supply.write(self.total_supply.read() + amount);
            self.balances.entry(recipient).write(self.balances.entry(recipient).read() + amount);

            self
                .emit(
                    Event::Transfer(
                        Transfer {
                            from: contract_address_const::<0>(), to: recipient, value: amount,
                        },
                    ),
                );

            self.emit(Event::TokensMinted(TokensMinted { recipient, amount, minter: caller }));
        }

        /// Get the contract owner
        fn owner(self: @ContractState) -> ContractAddress {
            self.owner.read()
        }

        /// Helper: Convert dollars to USDC wei (e.g., 25.50 -> 25_500_000)
        fn dollars_to_wei(self: @ContractState, dollars: u256) -> u256 {
            dollars * 1_000_000 // Multiply by 10^6 (6 decimals)
        }

        /// Helper: Convert USDC wei to dollars for display (25_500_000 -> 25)
        fn wei_to_dollars(self: @ContractState, wei_amount: u256) -> u256 {
            wei_amount / 1_000_000 // Divide by 10^6 (6 decimals)
        }
    }

    // Internal helper functions
    #[generate_trait]
    impl InternalImpl of InternalTrait {
        fn transfer_helper(
            ref self: ContractState,
            sender: ContractAddress,
            recipient: ContractAddress,
            amount: u256,
        ) {
            assert(!sender.is_zero(), 'MockUSDC: transfer from 0');
            assert(!recipient.is_zero(), 'MockUSDC: transfer to 0');

            let sender_balance = self.balances.entry(sender).read();
            assert(sender_balance >= amount, 'MockUSDC: insufficient balance');

            self.balances.entry(sender).write(sender_balance - amount);
            self.balances.entry(recipient).write(self.balances.entry(recipient).read() + amount);

            self.emit(Event::Transfer(Transfer { from: sender, to: recipient, value: amount }));
        }

        fn spend_allowance(
            ref self: ContractState, owner: ContractAddress, spender: ContractAddress, amount: u256,
        ) {
            let current_allowance = self.allowances.entry((owner, spender)).read();
            assert(current_allowance >= amount, 'MkUSDC: insufficient allowance');
            self.allowances.entry((owner, spender)).write(current_allowance - amount);
        }

        fn approve_helper(
            ref self: ContractState, owner: ContractAddress, spender: ContractAddress, amount: u256,
        ) {
            assert(!spender.is_zero(), 'MockUSDC: approve to 0');
            self.allowances.entry((owner, spender)).write(amount);
            self.emit(Event::Approval(Approval { owner, spender, value: amount }));
        }
    }
}

