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

### `get_group_member_count(group_id: u256) -> u32`
Returns the total number of members in a group.
- **Returns**: Member count as u32
- **Example**: `get_group_member_count(1)` returns 4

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

### `get_group_expense_count(group_id: u256) -> u256`
Returns the total number of expenses in a group.
- **Returns**: Expense count as u256
- **Example**: `get_group_expense_count(1)` returns 5

---

## 📊 Query Functions

### `get_group(group_id: u256) -> Group`
Returns complete group details (name, emoji, creator, status, totals).

### `get_group_members(group_id: u256) -> Span<ContractAddress>`
Returns array of all group member addresses.

### `get_user_balance(user: ContractAddress, group_id: u256) -> i129`
Returns user's balance in group.
- **Positive**: User is owed money
- **Negative**: User owes money
- **Zero**: User is settled

### `get_balance(group_id: u256) -> i129`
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

## 💳 Per-Expense Settlement Functions

### `settle_expense(expense_id: u256) -> u256`
Settles debt for a specific expense instead of all debts at once.
- **Requires**: User must have unsettled debt for this expense
- **Requires**: Sufficient ERC20 allowance for debt amount
- **Returns**: Amount settled for this expense
- **Example**: `settle_expense(3)` // Settle only expense #3

### `get_user_expense_debts(user: ContractAddress, group_id: u256) -> Span<ExpenseDebt>`
Returns all expense debts for a user in a specific group.
- **Returns**: Array of ExpenseDebt structs showing unsettled debts
- **Example**: `get_user_expense_debts(user_addr, 1)`

### `get_expense_debts(expense_id: u256) -> Span<ExpenseDebt>`
Returns all debts created by a specific expense.
- **Returns**: Array of ExpenseDebt structs for all debtors
- **Example**: `get_expense_debts(3)`

### `get_expense_debt(debt_id: u256) -> ExpenseDebt`
Returns details for a specific debt by its ID.
- **Returns**: ExpenseDebt struct with debt details
- **Example**: `get_expense_debt(15)`

### `is_expense_settled_by_user(expense_id: u256, user: ContractAddress) -> bool`
Checks if a user has settled their debt for a specific expense.
- **Returns**: True if settled, false if debt remains
- **Example**: `is_expense_settled_by_user(3, user_addr)`

### `get_user_debt_for_expense(user: ContractAddress, expense_id: u256) -> u256`
Returns the amount a user owes for a specific expense.
- **Returns**: Debt amount in USDC wei, 0 if settled or user was payer
- **Example**: `get_user_debt_for_expense(user_addr, 3)`

---

## 🌍 Global Debt Tracking Functions

### `get_user_total_debt(user: ContractAddress) -> u256`
Returns total amount user owes across all groups.
- **Returns**: Total debt in USDC wei
- **Example**: `get_user_total_debt(user_addr)` returns 45000000 // $45

### `get_user_total_credit(user: ContractAddress) -> u256`
Returns total amount user is owed across all groups.
- **Returns**: Total credit in USDC wei
- **Example**: `get_user_total_credit(user_addr)` returns 25000000 // $25

### `get_user_net_balance_global(user: ContractAddress) -> i129`
Returns user's net balance across all groups (credit - debt).
- **Returns**: Net balance as i129 (positive = net creditor, negative = net debtor)
- **Example**: `get_user_net_balance_global(user_addr)`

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
    total_expenses: u256, (in cents)
    total_owed: u256,
    creditor_count: u32,
    total_members: u32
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

### `ExpenseDebt`
```cairo
struct ExpenseDebt {
    debt_id: u256,        // Unique debt ID
    group_id: u256,
    expense_id: u256,     // Which expense created this debt
    debtor: ContractAddress,
    amount: u256,         // Amount owed (in USDC wei)
    is_settled: bool,     // Whether debt has been paid
    settled_at: u64       // Timestamp when settled (0 if not settled)
}
```

### `i129` - Signed Integer Type
The contract uses a custom signed 129-bit integer type to represent balances that can be positive (owed money) or negative (owes money).

```cairo
struct i129 {
    mag: u128,    // Magnitude (absolute value)
    sign: bool    // true = negative, false = positive
}
```

**Key Properties:**
- **Positive i129**: User is owed money (creditor)
- **Negative i129**: User owes money (debtor)  
- **Zero i129**: User is settled (no debt or credit)

**Frontend Handling:**
```javascript
// Converting i129 to display value
function i129ToDisplay(i129_value) {
    const { mag, sign } = i129_value;
    const amount = mag / 1_000_000; // Convert USDC wei to dollars
    return sign ? -amount : amount;
}

// Example: { mag: 15000000, sign: true } = -$15.00 (user owes $15)
// Example: { mag: 25000000, sign: false } = +$25.00 (user is owed $25)
```

---

## 🔄 Typical Frontend Flow

```javascript
// 1. Create group
const groupId = await contract.create_group('Lagos Trip', '0x123');

// 2. Add members
await contract.add_member_by_username(groupId, 'ife_dev');
await contract.add_member_by_username(groupId, 'chika_crypto');

// 3. Add expenses  
await contract.add_expense(groupId, 4000, 'Airbnb'); // $40.00

// 4. Check balances
const balance = await contract.get_user_balance(userAddress, groupId);

// 5. Settle debt (if balance < 0)
if (balance.sign && balance.mag > 0) { // negative balance = debt
    await erc20.approve(contractAddress, balance.mag);
    await contract.settle_balance(groupId);
}
```

---

## 🆕 Recently Added Functions

The following functions have been added to support granular expense settlement and global debt tracking:

### Per-Expense Settlement
- `settle_expense(expense_id: u256) -> u256` - Settle debt for specific expense
- `get_user_expense_debts(user, group_id) -> Span<ExpenseDebt>` - Get user's debts in group
- `get_expense_debts(expense_id) -> Span<ExpenseDebt>` - Get all debts for expense
- `get_expense_debt(debt_id) -> ExpenseDebt` - Get specific debt details
- `is_expense_settled_by_user(expense_id, user) -> bool` - Check if expense settled
- `get_user_debt_for_expense(user, expense_id) -> u256` - Get debt amount for expense

### Global Tracking
- `get_user_total_debt(user) -> u256` - Total debt across all groups
- `get_user_total_credit(user) -> u256` - Total credit across all groups  
- `get_user_net_balance_global(user) -> i129` - Net balance across all groups

### Additional Utilities
- `get_group_member_count(group_id) -> u32` - Get member count
- `get_group_expense_count(group_id) -> u256` - Get expense count

---

## 🚀 Deployed Contracts (Sepolia)

```rust
Mock USDC Token: 0x05ce50f20396d8aa6c1c8638bbfee5a5cae5fcec5b4192a774e45ca814fb508c
BrokeTogether Contract: 0x07c683a7b05c96c7403db34afd96412b6b0dd46240bdccbaa9bfb858f3d9ea31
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
- **ERC20 Approval**: Required before `settle_balance()` or `settle_expense()`
- **Usernames**: Must start with '@' by convention
- **Balances**: Positive = owed money, Negative = owes money
- **Group Status**: Only 'Open' groups accept new expenses/members
- **Emojis**: Only pass the HEX value not the actual emoji (e.g, 0x3146363032)
- **Token**: Uses Mock USDC with 6 decimals (like real USDC)
- **i129 Type**: Custom signed integer for representing both debts and credits