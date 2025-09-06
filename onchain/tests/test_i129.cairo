use broke_together::utils::i129::{i129, i129Impl, i129Trait, i129Zero};
use core::num::traits::Zero;

#[test]
fn test_i129_creation() {
    let zero = i129Zero::zero();
    assert(zero.mag == 0, 'Zero magnitude wrong');
    assert(!zero.sign, 'Zero sign wrong');
    assert(zero.is_zero(), 'Zero check failed');

    let positive = i129Impl::new(100, false);
    assert(positive.mag == 100, 'Positive magnitude wrong');
    assert(!positive.sign, 'Positive sign wrong');
    assert(positive.is_positive(), 'Positive check failed');

    let negative = i129Impl::new(100, true);
    assert(negative.mag == 100, 'Negative magnitude wrong');
    assert(negative.sign, 'Negative sign wrong');
    assert(negative.is_negative(), 'Negative check failed');
}

#[test]
fn test_i129_zero_edge_case() {
    // Zero with sign=true should become actual zero
    let fake_zero = i129Impl::new(0, true);
    assert!(!fake_zero.sign, "Zero with sign should be positive");
    assert(fake_zero.is_zero(), 'Fake zero should be zero');
}

#[test]
fn test_i129_conversions() {
    // u128 -> i129
    let from_u128: i129 = 1500000_u128.into();
    assert(from_u128.mag == 1500000, 'u128 conversion wrong');
    assert!(!from_u128.sign, "u128 conversion should be positive");

    // u256 -> i129
    let from_u256: i129 = 2500000_u256.try_into().unwrap();
    assert(from_u256.mag == 2500000, 'u256 conversion wrong');
    assert!(!from_u256.sign, "u256 conversion should be positive");

    // i129 -> u256 (positive)
    let positive = i129Impl::new(1000000, false);
    let to_u256: u256 = positive.try_into().unwrap();
    assert(to_u256 == 1000000, 'i129 to u256 wrong');

    // i129 -> u256 (negative should fail)
    let negative = i129Impl::new(1000000, true);
    let result: Option<u256> = negative.try_into();
    assert(result.is_none(), 'Negative to u256 should fail');
}

#[test]
fn test_i129_arithmetic_basic() {
    let positive_10 = i129Impl::new(10, false);
    let positive_5 = i129Impl::new(5, false);
    let negative_3 = i129Impl::new(3, true);

    // Positive + Positive = Positive
    let result = positive_10 + positive_5;
    assert(result.mag == 15, 'Pos + Pos magnitude wrong');
    assert(!result.sign, 'Pos + Pos should be positive');

    // Positive - Positive (larger - smaller)
    let result = positive_10 - positive_5;
    assert(result.mag == 5, 'Pos - Pos magnitude wrong');
    assert(!result.sign, 'Pos - Pos should be positive');

    // Positive - Positive (smaller - larger)
    let result = positive_5 - positive_10;
    assert(result.mag == 5, 'Small - Large magnitude wrong');
    assert!(result.sign, "Small - Large should be negative");

    // Positive + Negative (net positive)
    let result = positive_10 + negative_3;
    assert(result.mag == 7, 'Pos + Neg magnitude wrong');
    assert(!result.sign, 'Net positive wrong');

    // Positive + Negative (net negative)
    let result = positive_5 + negative_3;
    let result = result + negative_3; // 5 - 3 - 3 = -1
    assert(result.mag == 1, 'Net negative magnitude wrong');
    assert(result.sign, 'Net negative sign wrong');
}

#[test]
fn test_i129_expense_scenario() {
    // Simulate BrokeTogether expense splitting
    let initial_balance = i129Zero::zero();

    // User pays $20, split among 2 people = owes $10 each to others
    let expense_total: i129 = 20_000_000_u128.into(); // $20 in USDC wei
    let split_per_person: i129 = 10_000_000_u128.into(); // $10 in USDC wei

    // Payer gets: +$20 - $10 = +$10 (net owed)
    let payer_balance = initial_balance + expense_total - split_per_person;
    assert(payer_balance.mag == 10_000_000, 'Payer balance wrong');
    assert(!payer_balance.sign, 'Payer should be owed money');

    // Other person gets: -$10 (debt)
    let other_balance = initial_balance - split_per_person;
    assert(other_balance.mag == 10_000_000, 'Other balance magnitude wrong');
    assert(other_balance.sign, 'Other should owe money');

    // Verify total balance = 0
    let total = payer_balance + other_balance;
    assert(total.is_zero(), 'Total should be zero');
}

#[test]
fn test_i129_comparisons() {
    let positive_10 = i129Impl::new(10, false);
    let positive_5 = i129Impl::new(5, false);
    let negative_5 = i129Impl::new(5, true);
    let zero = i129Zero::zero();

    // Positive vs Zero
    assert(positive_10 > zero, 'Positive should be > zero');
    assert(zero < positive_10, 'Zero should be < positive');

    // Negative vs Zero
    assert(negative_5 < zero, 'Negative should be < zero');
    assert(zero > negative_5, 'Zero should be > negative');

    // Positive vs Negative
    assert(positive_5 > negative_5, 'Positive should be > negative');
    assert(negative_5 < positive_5, 'Negative should be < positive');

    // Same magnitude, different signs
    let pos_amount = i129Impl::new(1500000, false);
    let neg_amount = i129Impl::new(1500000, true);
    assert(pos_amount > neg_amount, 'Same mag: pos > neg');
    assert(neg_amount < pos_amount, 'Same mag: neg < pos');

    // Settlement check simulation
    assert(neg_amount < zero, 'User with debt should be < 0');
    assert!(!(pos_amount < zero), "User owed money should not be < 0");
}

#[test]
fn test_i129_storage_packing() {
    // Test that pack/unpack roundtrip works
    let original_pos = i129Impl::new(1500000, false);
    let packed = core::starknet::storage_access::StorePacking::pack(original_pos);
    let unpacked = core::starknet::storage_access::StorePacking::unpack(packed);
    assert(original_pos == unpacked, 'Positive pack/unpack failed');

    let original_neg = i129Impl::new(1500000, true);
    let packed = core::starknet::storage_access::StorePacking::pack(original_neg);
    let unpacked = core::starknet::storage_access::StorePacking::unpack(packed);
    assert(original_neg == unpacked, 'Negative pack/unpack failed');

    let original_zero = i129Zero::zero();
    let packed = core::starknet::storage_access::StorePacking::pack(original_zero);
    let unpacked = core::starknet::storage_access::StorePacking::unpack(packed);
    assert(original_zero == unpacked, 'Zero pack/unpack failed');
}

#[test]
fn test_i129_lagos_scenario() {
    // Full Lagos Beach Trip scenario with i129
    let zero = i129Zero::zero();

    // 4 people: Tolu (payer1), Ife, Chika, Sarah (payer2)
    let mut tolu_balance = zero;
    let mut ife_balance = zero;
    let mut chika_balance = zero;
    let mut sarah_balance = zero;

    // Tolu pays $40 for Airbnb (split 4 ways = $10 each)
    let airbnb_total: i129 = 40_000_000_u128.into();
    let airbnb_split: i129 = 10_000_000_u128.into();

    tolu_balance = tolu_balance + airbnb_total - airbnb_split; // +40 -10 = +30
    ife_balance = ife_balance - airbnb_split; // -10
    chika_balance = chika_balance - airbnb_split; // -10  
    sarah_balance = sarah_balance - airbnb_split; // -10

    // Sarah pays $20 for Uber (split 4 ways = $5 each)
    let uber_total: i129 = 20_000_000_u128.into();
    let uber_split: i129 = 5_000_000_u128.into();

    tolu_balance = tolu_balance - uber_split; // +30 -5 = +25
    ife_balance = ife_balance - uber_split; // -10 -5 = -15
    chika_balance = chika_balance - uber_split; // -10 -5 = -15
    sarah_balance = sarah_balance + uber_total - uber_split; // -10 +20 -5 = +5

    // Verify final balances
    assert(tolu_balance.mag == 25_000_000, 'Tolu final balance wrong');
    assert(!tolu_balance.sign, 'Tolu should be owed money');

    assert(ife_balance.mag == 15_000_000, 'Ife final balance wrong');
    assert(ife_balance.sign, 'Ife should owe money');

    assert(chika_balance.mag == 15_000_000, 'Chika final balance wrong');
    assert(chika_balance.sign, 'Chika should owe money');

    assert(sarah_balance.mag == 5_000_000, 'Sarah final balance wrong');
    assert(!sarah_balance.sign, 'Sarah should be owed money');

    // Verify conservation: total should be zero
    let total = tolu_balance + ife_balance + chika_balance + sarah_balance;
    assert(total.is_zero(), 'Total balance should be zero');

    // Verify settlement conditions
    assert(ife_balance < zero, 'Ife should be able to settle');
    assert(chika_balance < zero, 'Chika should be able to settle');
    assert(!(tolu_balance < zero), 'Tolu should not need to settle');
    assert(!(sarah_balance < zero), 'Sarah should not need to settle');
}
