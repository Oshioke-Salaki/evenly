use core::num::traits::Zero;
use core::ops::{AddAssign, SubAssign};
use core::traits::{Into, TryInto};
use starknet::storage_access::StorePacking;

#[derive(Copy, Drop, Serde, Debug)]
pub struct i129 {
    pub mag: u128,
    pub sign: bool,
}

#[generate_trait]
pub impl i129Impl of i129Trait {
    fn new(mag: u128, sign: bool) -> i129 {
        i129 { mag, sign: sign & (mag != 0) }
    }

    fn is_negative(self: i129) -> bool {
        self.sign & (self.mag != 0)
    }

    fn is_positive(self: i129) -> bool {
        !self.sign & (self.mag != 0)
    }
}

// Zero trait
pub impl i129Zero of Zero<i129> {
    fn zero() -> i129 {
        i129 { mag: 0, sign: false }
    }

    fn is_zero(self: @i129) -> bool {
        self.mag.is_zero()
    }

    fn is_non_zero(self: @i129) -> bool {
        self.mag.is_non_zero()
    }
}

impl u128IntoI129 of Into<u128, i129> {
    fn into(self: u128) -> i129 {
        i129 { mag: self, sign: false }
    }
}

impl u256TryIntoI129 of TryInto<u256, i129> {
    fn try_into(self: u256) -> Option<i129> { //TODO
        let mag: u128 = self.try_into()?;
        Option::Some(i129 { mag, sign: false })
    }
}

impl i129TryIntoU256 of TryInto<i129, u256> {
    fn try_into(self: i129) -> Option<u256> {
        if self.is_negative() {
            Option::None(())
        } else {
            Option::Some(self.mag.into())
        }
    }
}

// Storage packing
impl i129StorePacking of StorePacking<i129, felt252> {
    fn pack(value: i129) -> felt252 {
        assert(value.mag < 0x80000000000000000000000000000000, 'i129_store_overflow');
        if value.sign {
            -value.mag.into()
        } else {
            value.mag.into()
        }
    }

    fn unpack(value: felt252) -> i129 {
        if value.into() >= 0x80000000000000000000000000000000_u256 {
            i129Impl::new((-value).try_into().unwrap(), true)
        } else {
            i129Impl::new(value.try_into().unwrap(), false)
        }
    }
}

// Basic arithmetic
impl i129Add of Add<i129> {
    fn add(lhs: i129, rhs: i129) -> i129 {
        if lhs.sign == rhs.sign {
            i129Impl::new(lhs.mag + rhs.mag, lhs.sign)
        } else {
            let (larger, smaller) = if lhs.mag >= rhs.mag {
                (lhs, rhs)
            } else {
                (rhs, lhs)
            };
            i129Impl::new(larger.mag - smaller.mag, larger.sign)
        }
    }
}

impl i129Sub of Sub<i129> {
    fn sub(lhs: i129, rhs: i129) -> i129 {
        lhs + i129Impl::new(rhs.mag, !rhs.sign)
    }
}

impl i129Neg of Neg<i129> {
    fn neg(a: i129) -> i129 {
        i129Impl::new(a.mag, !a.sign)
    }
}

// Comparisons
impl i129PartialEq of PartialEq<i129> {
    fn eq(lhs: @i129, rhs: @i129) -> bool {
        (lhs.mag == rhs.mag) & ((lhs.sign == rhs.sign) | (*lhs.mag == 0))
    }

    fn ne(lhs: @i129, rhs: @i129) -> bool {
        !Self::eq(lhs, rhs)
    }
}

impl i129PartialOrd of PartialOrd<i129> {
    fn lt(lhs: i129, rhs: i129) -> bool {
        if lhs.sign & !rhs.sign {
            return true; // negative < positive
        }
        if !lhs.sign & rhs.sign {
            return false; // positive > negative
        }
        if lhs.sign & rhs.sign {
            return lhs.mag > rhs.mag; // both negative: larger mag = smaller value
        } else {
            return lhs.mag < rhs.mag; // both positive: smaller mag = smaller value
        }
    }

    fn le(lhs: i129, rhs: i129) -> bool {
        i129PartialEq::eq(@lhs, @rhs) | Self::lt(lhs, rhs)
    }

    fn gt(lhs: i129, rhs: i129) -> bool {
        !Self::le(lhs, rhs)
    }

    fn ge(lhs: i129, rhs: i129) -> bool {
        !Self::lt(lhs, rhs)
    }
}

impl i129Mul of Mul<i129> {
    fn mul(lhs: i129, rhs: i129) -> i129 {
        i129Impl::new(lhs.mag * rhs.mag, lhs.sign ^ rhs.sign)
    }
}

impl i129SubAssign of SubAssign<i129, i129> {
    fn sub_assign(ref self: i129, rhs: i129) {
        self = Sub::sub(self, rhs);
    }
}

impl i129AddAssign of AddAssign<i129, i129> {
    fn add_assign(ref self: i129, rhs: i129) {
        self = Add::add(self, rhs);
    }
}
