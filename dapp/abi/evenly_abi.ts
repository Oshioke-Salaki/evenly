import { Abi } from "starknet";

export const EVENLY_ABI: Abi = [
  {
    type: "impl",
    name: "EvenlyImpl",
    interface_name: "evenly::interface::IEvenly",
  },
  {
    type: "struct",
    name: "core::byte_array::ByteArray",
    members: [
      {
        name: "data",
        type: "core::array::Array::<core::bytes_31::bytes31>",
      },
      {
        name: "pending_word",
        type: "core::felt252",
      },
      {
        name: "pending_word_len",
        type: "core::integer::u32",
      },
    ],
  },
  {
    type: "struct",
    name: "core::integer::u256",
    members: [
      {
        name: "low",
        type: "core::integer::u128",
      },
      {
        name: "high",
        type: "core::integer::u128",
      },
    ],
  },
  {
    type: "struct",
    name: "evenly::types::Group",
    members: [
      {
        name: "group_id",
        type: "core::integer::u256",
      },
      {
        name: "name",
        type: "core::felt252",
      },
      {
        name: "emoji",
        type: "core::byte_array::ByteArray",
      },
      {
        name: "creator",
        type: "core::starknet::contract_address::ContractAddress",
      },
      {
        name: "status",
        type: "core::felt252",
      },
      {
        name: "created_at",
        type: "core::integer::u64",
      },
      {
        name: "total_expenses",
        type: "core::integer::u256",
      },
      {
        name: "total_owed",
        type: "core::integer::u256",
      },
      {
        name: "creditor_count",
        type: "core::integer::u32",
      },
      {
        name: "total_members",
        type: "core::integer::u32",
      },
    ],
  },
  {
    type: "struct",
    name: "core::array::Span::<core::starknet::contract_address::ContractAddress>",
    members: [
      {
        name: "snapshot",
        type: "@core::array::Array::<core::starknet::contract_address::ContractAddress>",
      },
    ],
  },
  {
    type: "enum",
    name: "core::bool",
    variants: [
      {
        name: "False",
        type: "()",
      },
      {
        name: "True",
        type: "()",
      },
    ],
  },
  {
    type: "struct",
    name: "evenly::utils::i129::i129",
    members: [
      {
        name: "mag",
        type: "core::integer::u128",
      },
      {
        name: "sign",
        type: "core::bool",
      },
    ],
  },
  {
    type: "struct",
    name: "evenly::types::Expense",
    members: [
      {
        name: "expense_id",
        type: "core::integer::u256",
      },
      {
        name: "group_id",
        type: "core::integer::u256",
      },
      {
        name: "payer",
        type: "core::starknet::contract_address::ContractAddress",
      },
      {
        name: "amount",
        type: "core::integer::u256",
      },
      {
        name: "description",
        type: "core::byte_array::ByteArray",
      },
      {
        name: "timestamp",
        type: "core::integer::u64",
      },
    ],
  },
  {
    type: "struct",
    name: "core::array::Span::<evenly::types::Expense>",
    members: [
      {
        name: "snapshot",
        type: "@core::array::Array::<evenly::types::Expense>",
      },
    ],
  },
  {
    type: "struct",
    name: "evenly::types::ExpenseDebt",
    members: [
      {
        name: "debt_id",
        type: "core::integer::u256",
      },
      {
        name: "group_id",
        type: "core::integer::u256",
      },
      {
        name: "expense_id",
        type: "core::integer::u256",
      },
      {
        name: "debtor",
        type: "core::starknet::contract_address::ContractAddress",
      },
      {
        name: "amount",
        type: "core::integer::u256",
      },
      {
        name: "is_settled",
        type: "core::bool",
      },
      {
        name: "settled_at",
        type: "core::integer::u64",
      },
    ],
  },
  {
    type: "struct",
    name: "core::array::Span::<evenly::types::ExpenseDebt>",
    members: [
      {
        name: "snapshot",
        type: "@core::array::Array::<evenly::types::ExpenseDebt>",
      },
    ],
  },
  {
    type: "struct",
    name: "core::array::Span::<core::integer::u256>",
    members: [
      {
        name: "snapshot",
        type: "@core::array::Array::<core::integer::u256>",
      },
    ],
  },
  {
    type: "interface",
    name: "evenly::interface::IEvenly",
    items: [
      {
        type: "function",
        name: "create_group",
        inputs: [
          {
            name: "name",
            type: "core::felt252",
          },
          {
            name: "emoji",
            type: "core::byte_array::ByteArray",
          },
        ],
        outputs: [
          {
            type: "core::integer::u256",
          },
        ],
        state_mutability: "external",
      },
      {
        type: "function",
        name: "add_member",
        inputs: [
          {
            name: "group_id",
            type: "core::integer::u256",
          },
          {
            name: "member",
            type: "core::starknet::contract_address::ContractAddress",
          },
        ],
        outputs: [],
        state_mutability: "external",
      },
      {
        type: "function",
        name: "close_group",
        inputs: [
          {
            name: "group_id",
            type: "core::integer::u256",
          },
        ],
        outputs: [],
        state_mutability: "external",
      },
      {
        type: "function",
        name: "get_group",
        inputs: [
          {
            name: "group_id",
            type: "core::integer::u256",
          },
        ],
        outputs: [
          {
            type: "evenly::types::Group",
          },
        ],
        state_mutability: "view",
      },
      {
        type: "function",
        name: "get_group_member_count",
        inputs: [
          {
            name: "group_id",
            type: "core::integer::u256",
          },
        ],
        outputs: [
          {
            type: "core::integer::u32",
          },
        ],
        state_mutability: "view",
      },
      {
        type: "function",
        name: "get_group_members",
        inputs: [
          {
            name: "group_id",
            type: "core::integer::u256",
          },
        ],
        outputs: [
          {
            type: "core::array::Span::<core::starknet::contract_address::ContractAddress>",
          },
        ],
        state_mutability: "view",
      },
      {
        type: "function",
        name: "is_group_member",
        inputs: [
          {
            name: "group_id",
            type: "core::integer::u256",
          },
          {
            name: "user",
            type: "core::starknet::contract_address::ContractAddress",
          },
        ],
        outputs: [
          {
            type: "core::bool",
          },
        ],
        state_mutability: "view",
      },
      {
        type: "function",
        name: "is_group_settled",
        inputs: [
          {
            name: "group_id",
            type: "core::integer::u256",
          },
        ],
        outputs: [
          {
            type: "core::bool",
          },
        ],
        state_mutability: "view",
      },
      {
        type: "function",
        name: "get_user_total_debt",
        inputs: [
          {
            name: "user",
            type: "core::starknet::contract_address::ContractAddress",
          },
        ],
        outputs: [
          {
            type: "core::integer::u256",
          },
        ],
        state_mutability: "view",
      },
      {
        type: "function",
        name: "get_user_total_credit",
        inputs: [
          {
            name: "user",
            type: "core::starknet::contract_address::ContractAddress",
          },
        ],
        outputs: [
          {
            type: "core::integer::u256",
          },
        ],
        state_mutability: "view",
      },
      {
        type: "function",
        name: "get_user_net_balance_global",
        inputs: [
          {
            name: "user",
            type: "core::starknet::contract_address::ContractAddress",
          },
        ],
        outputs: [
          {
            type: "evenly::utils::i129::i129",
          },
        ],
        state_mutability: "view",
      },
      {
        type: "function",
        name: "add_expense",
        inputs: [
          {
            name: "group_id",
            type: "core::integer::u256",
          },
          {
            name: "amount",
            type: "core::integer::u256",
          },
          {
            name: "description",
            type: "core::byte_array::ByteArray",
          },
        ],
        outputs: [
          {
            type: "core::integer::u256",
          },
        ],
        state_mutability: "external",
      },
      {
        type: "function",
        name: "get_expense",
        inputs: [
          {
            name: "expense_id",
            type: "core::integer::u256",
          },
        ],
        outputs: [
          {
            type: "evenly::types::Expense",
          },
        ],
        state_mutability: "view",
      },
      {
        type: "function",
        name: "get_group_expenses",
        inputs: [
          {
            name: "group_id",
            type: "core::integer::u256",
          },
        ],
        outputs: [
          {
            type: "core::array::Span::<evenly::types::Expense>",
          },
        ],
        state_mutability: "view",
      },
      {
        type: "function",
        name: "get_group_expense_count",
        inputs: [
          {
            name: "group_id",
            type: "core::integer::u256",
          },
        ],
        outputs: [
          {
            type: "core::integer::u256",
          },
        ],
        state_mutability: "view",
      },
      {
        type: "function",
        name: "get_user_balance",
        inputs: [
          {
            name: "user",
            type: "core::starknet::contract_address::ContractAddress",
          },
          {
            name: "group_id",
            type: "core::integer::u256",
          },
        ],
        outputs: [
          {
            type: "evenly::utils::i129::i129",
          },
        ],
        state_mutability: "view",
      },
      {
        type: "function",
        name: "get_balance",
        inputs: [
          {
            name: "group_id",
            type: "core::integer::u256",
          },
        ],
        outputs: [
          {
            type: "evenly::utils::i129::i129",
          },
        ],
        state_mutability: "view",
      },
      {
        type: "function",
        name: "settle_balance",
        inputs: [
          {
            name: "group_id",
            type: "core::integer::u256",
          },
        ],
        outputs: [
          {
            type: "core::integer::u256",
          },
        ],
        state_mutability: "external",
      },
      {
        type: "function",
        name: "settle_expense",
        inputs: [
          {
            name: "expense_id",
            type: "core::integer::u256",
          },
        ],
        outputs: [
          {
            type: "core::integer::u256",
          },
        ],
        state_mutability: "external",
      },
      {
        type: "function",
        name: "get_user_expense_debts",
        inputs: [
          {
            name: "user",
            type: "core::starknet::contract_address::ContractAddress",
          },
          {
            name: "group_id",
            type: "core::integer::u256",
          },
        ],
        outputs: [
          {
            type: "core::array::Span::<evenly::types::ExpenseDebt>",
          },
        ],
        state_mutability: "view",
      },
      {
        type: "function",
        name: "get_expense_debts",
        inputs: [
          {
            name: "expense_id",
            type: "core::integer::u256",
          },
        ],
        outputs: [
          {
            type: "core::array::Span::<evenly::types::ExpenseDebt>",
          },
        ],
        state_mutability: "view",
      },
      {
        type: "function",
        name: "get_expense_debt",
        inputs: [
          {
            name: "debt_id",
            type: "core::integer::u256",
          },
        ],
        outputs: [
          {
            type: "evenly::types::ExpenseDebt",
          },
        ],
        state_mutability: "view",
      },
      {
        type: "function",
        name: "is_expense_settled_by_user",
        inputs: [
          {
            name: "expense_id",
            type: "core::integer::u256",
          },
          {
            name: "user",
            type: "core::starknet::contract_address::ContractAddress",
          },
        ],
        outputs: [
          {
            type: "core::bool",
          },
        ],
        state_mutability: "view",
      },
      {
        type: "function",
        name: "get_user_debt_for_expense",
        inputs: [
          {
            name: "user",
            type: "core::starknet::contract_address::ContractAddress",
          },
          {
            name: "expense_id",
            type: "core::integer::u256",
          },
        ],
        outputs: [
          {
            type: "core::integer::u256",
          },
        ],
        state_mutability: "view",
      },
      {
        type: "function",
        name: "register_username",
        inputs: [
          {
            name: "username",
            type: "core::felt252",
          },
        ],
        outputs: [],
        state_mutability: "external",
      },
      {
        type: "function",
        name: "get_address_by_username",
        inputs: [
          {
            name: "username",
            type: "core::felt252",
          },
        ],
        outputs: [
          {
            type: "core::starknet::contract_address::ContractAddress",
          },
        ],
        state_mutability: "view",
      },
      {
        type: "function",
        name: "add_member_by_username",
        inputs: [
          {
            name: "group_id",
            type: "core::integer::u256",
          },
          {
            name: "username",
            type: "core::felt252",
          },
        ],
        outputs: [],
        state_mutability: "external",
      },
      {
        type: "function",
        name: "get_username_by_address",
        inputs: [
          {
            name: "address",
            type: "core::starknet::contract_address::ContractAddress",
          },
        ],
        outputs: [
          {
            type: "core::felt252",
          },
        ],
        state_mutability: "view",
      },
      {
        type: "function",
        name: "get_user_groups",
        inputs: [
          {
            name: "user",
            type: "core::starknet::contract_address::ContractAddress",
          },
        ],
        outputs: [
          {
            type: "core::array::Span::<core::integer::u256>",
          },
        ],
        state_mutability: "view",
      },
    ],
  },
  {
    type: "constructor",
    name: "constructor",
    inputs: [
      {
        name: "token",
        type: "core::starknet::contract_address::ContractAddress",
      },
    ],
  },
  {
    type: "event",
    name: "evenly::evenly::Evenly::GroupCreated",
    kind: "struct",
    members: [
      {
        name: "group_id",
        type: "core::integer::u256",
        kind: "key",
      },
      {
        name: "name",
        type: "core::felt252",
        kind: "data",
      },
      {
        name: "creator",
        type: "core::starknet::contract_address::ContractAddress",
        kind: "data",
      },
      {
        name: "created_at",
        type: "core::integer::u64",
        kind: "data",
      },
    ],
  },
  {
    type: "event",
    name: "evenly::evenly::Evenly::ExpenseAdded",
    kind: "struct",
    members: [
      {
        name: "group_id",
        type: "core::integer::u256",
        kind: "key",
      },
      {
        name: "expense_id",
        type: "core::integer::u256",
        kind: "key",
      },
      {
        name: "payer",
        type: "core::starknet::contract_address::ContractAddress",
        kind: "data",
      },
      {
        name: "amount",
        type: "core::integer::u256",
        kind: "data",
      },
      {
        name: "description",
        type: "core::byte_array::ByteArray",
        kind: "data",
      },
      {
        name: "timestamp",
        type: "core::integer::u64",
        kind: "data",
      },
    ],
  },
  {
    type: "event",
    name: "evenly::evenly::Evenly::BalanceSettled",
    kind: "struct",
    members: [
      {
        name: "group_id",
        type: "core::integer::u256",
        kind: "key",
      },
      {
        name: "user",
        type: "core::starknet::contract_address::ContractAddress",
        kind: "key",
      },
      {
        name: "amount",
        type: "core::integer::u256",
        kind: "data",
      },
    ],
  },
  {
    type: "event",
    name: "evenly::evenly::Evenly::BalanceWithdrawn",
    kind: "struct",
    members: [
      {
        name: "group_id",
        type: "core::integer::u256",
        kind: "key",
      },
      {
        name: "user",
        type: "core::starknet::contract_address::ContractAddress",
        kind: "key",
      },
      {
        name: "amount",
        type: "core::integer::u256",
        kind: "data",
      },
    ],
  },
  {
    type: "event",
    name: "evenly::evenly::Evenly::ExpenseDebtCreated",
    kind: "struct",
    members: [
      {
        name: "debt_id",
        type: "core::integer::u256",
        kind: "key",
      },
      {
        name: "expense_id",
        type: "core::integer::u256",
        kind: "key",
      },
      {
        name: "debtor",
        type: "core::starknet::contract_address::ContractAddress",
        kind: "key",
      },
      {
        name: "group_id",
        type: "core::integer::u256",
        kind: "data",
      },
      {
        name: "amount",
        type: "core::integer::u256",
        kind: "data",
      },
    ],
  },
  {
    type: "event",
    name: "evenly::evenly::Evenly::ExpenseDebtSettled",
    kind: "struct",
    members: [
      {
        name: "debt_id",
        type: "core::integer::u256",
        kind: "key",
      },
      {
        name: "expense_id",
        type: "core::integer::u256",
        kind: "key",
      },
      {
        name: "debtor",
        type: "core::starknet::contract_address::ContractAddress",
        kind: "key",
      },
      {
        name: "group_id",
        type: "core::integer::u256",
        kind: "data",
      },
      {
        name: "amount",
        type: "core::integer::u256",
        kind: "data",
      },
      {
        name: "settled_at",
        type: "core::integer::u64",
        kind: "data",
      },
    ],
  },
  {
    type: "event",
    name: "evenly::evenly::Evenly::Event",
    kind: "enum",
    variants: [
      {
        name: "GroupCreated",
        type: "evenly::evenly::Evenly::GroupCreated",
        kind: "nested",
      },
      {
        name: "ExpenseAdded",
        type: "evenly::evenly::Evenly::ExpenseAdded",
        kind: "nested",
      },
      {
        name: "BalanceSettled",
        type: "evenly::evenly::Evenly::BalanceSettled",
        kind: "nested",
      },
      {
        name: "BalanceWithdrawn",
        type: "evenly::evenly::Evenly::BalanceWithdrawn",
        kind: "nested",
      },
      {
        name: "ExpenseDebtCreated",
        type: "evenly::evenly::Evenly::ExpenseDebtCreated",
        kind: "nested",
      },
      {
        name: "ExpenseDebtSettled",
        type: "evenly::evenly::Evenly::ExpenseDebtSettled",
        kind: "nested",
      },
    ],
  },
];
