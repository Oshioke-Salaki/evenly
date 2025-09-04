# BrokeTogether Contract API Documentation

## 🏗️ Group Management

### `create_group(name: felt252, emoji: ByteArray) -> u256`
Creates a new expense group. Creator is automatically added as member.
- **Params**: Group name, emoji (e.g., "0x3146363032")  
- **Returns**: Group ID
- **Example**: `create_group('Lagos Trip', "0x3146363032")`

### `add_member(group_id: u256, member: ContractAddress)`
Adds a member to group. Only group creator can add members.
- **Requires**: Caller must be group creator
- **Example**: `add_member(1, 0x123...)`

### `add_member_by_username(group_id: u256, username: felt252)`
Adds member using their registered username instead of address.
- **Requires**: Username must be registered
- **Example**: `add_member_by_username(1, '@tolu_lagos')`

### `close_group(group_id: u256)`
Closes a group permanently. Only creator can close settled groups.
- **Requires**: Group must be fully settled (all balances = 0)

---

## 💰 Expense Management

### `add_expense(group_id: u256, amount: u256, description: ByteArray) -> u256`
Records an expense paid by caller. Automatically splits cost among all members.
- **Amount**: In cents (e.g., $25.50 = 2550)
- **Returns**: Expense ID
- **Example**: `add_expense(1, 4000, "Airbnb for 2 nights")` // $40.00

### `settle_balance(group_id: u256) -> u256`
Pays your debt to the group. Distributes payment proportionally to creditors.
- **Requires**: User must have negative balance (owe money)
- **Requires**: Sufficient ERC20 allowance for contract
- **Returns**: Amount settled

---

## 📊 Query Functions

### `get_group(group_id: u256) -> Group`
Returns complete group details (name, emoji, creator, status, totals).

### `get_group_members(group_id: u256) -> Span<ContractAddress>`
Returns array of all group member addresses.

### `get_user_balance(user: ContractAddress, group_id: u256) -> i128`
Returns user's balance in group.
- **Positive**: User is owed money
- **Negative**: User owes money
- **Zero**: User is settled

### `get_balance(group_id: u256) -> i128`
Convenience function returning caller's balance in group.

### `get_group_expenses(group_id: u256) -> Span<Expense>`
Returns all expenses for a group.

### `get_expense(expense_id: u256) -> Expense`
Returns details for specific expense.

### `is_group_settled(group_id: u256) -> bool`
Returns true if all group members have zero balance.

### `is_group_member(group_id: u256, user: ContractAddress) -> bool`
Checks if user is a member of the group.

### `get_user_groups(user: ContractAddress) -> Span<u256>`
Returns array of all group IDs that user is a member of.

---

## 👤 Username System

### `register_username(username: felt252)`
Register a unique username for your address. One username per address.
- **Example**: `register_username('@tolu_lagos')`

### `get_address_by_username(username: felt252) -> ContractAddress`
Resolve username to contract address. Returns zero address if not found.

### `get_username_by_address(address: ContractAddress) -> felt252`
Get username for an address. Returns 0 if no username registered.

---

## 📋 Data Types

### `Group`
```cairo
struct Group {
    group_id: u256,
    name: felt252,
    emoji: ByteArray,
    creator: ContractAddress,
    status: felt252, // 'Open' or 'Closed'
    created_at: u64,
    total_expenses: u256,
    total_owed: u256,
    creditor_count: u32
}
```

### `Expense`
```cairo
struct Expense {
    expense_id: u256,
    group_id: u256,
    payer: ContractAddress,
    amount: u256, // In cents
    description: ByteArray,
    timestamp: u64
}
```

---

## 🔄 Typical Frontend Flow

```javascript
// 1. Create group
const groupId = await contract.create_group('Lagos Trip', '0x123');

// 2. Add members
await contract.add_member_by_username(groupId, '@ife_dev');
await contract.add_member_by_username(groupId, '@chika_crypto');

// 3. Add expenses  
await contract.add_expense(groupId, 4000, 'Airbnb'); // $40.00

// 4. Check balances
const balance = await contract.get_user_balance(userAddress, groupId);

// 5. Settle debt (if balance < 0)
if (balance < 0) {
    await erc20.approve(contractAddress, Math.abs(balance));
    await contract.settle_balance(groupId);
}
```

## 🚀 Deployed Contracts (Sepolia)

```rust
Mock USDC Token: 0x05ce50f20396d8aa6c1c8638bbfee5a5cae5fcec5b4192a774e45ca814fb508c
BrokeTogether Contract: 0x066457d0181aef4ad03c5d00a502aecc591da9d00afdb45c545f44469346bf92
```

## Getting Test Tokens
### To get Mock USDC for testing:

- Connect Your Wallet: Use ArgentX or Braavos wallet connected to Starknet Sepolia testnet
Find the Contract:

- Go to Voyager or StarkScan
Search for Mock USDC contract: `0x05ce50f20396d8aa6c1c8638bbfee5a5cae5fcec5b4192a774e45ca814fb508c`


- Call the Faucet Function:

Navigate to the Write Contract tab
Find the faucet function
Enter amount: 100000000 (for 100 USDC with 6 decimals)
Maximum per call: 1000000000 (1000 USDC)
Click Write and confirm transaction


Verify Balance: Check your wallet or use the balance_of function with your wallet address


---

## ⚠️ Important Notes

- **Amounts(In)**: Always in cents (e.g., $25.50 = 2550)
- **Amounts(Out)**: Always in 6 decimals (e.g., 25500000 = 25.50 or -25500000 = -25.50)
- **ERC20 Approval**: Required before `settle_balance()`  
- **Usernames**: Must start with '@' by convention
- **Balances**: Positive = owed money, Negative = owes money
- **Group Status**: Only 'Open' groups accept new expenses/members
- **Emojis**: Only pass the HEX value not the actual emoji (e.g, 0x3146363032)
- **Token**: Uses Mock USDC with 6 decimals (like real USDC)