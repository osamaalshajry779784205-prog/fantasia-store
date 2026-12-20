<?php

namespace App\Services;

use App\Models\Coupon;

class CouponService
{
    /**
     * Validate a coupon code and calculate the integer minor-unit discount server-side.
     *
     * @return array{valid: bool, reason?: string, minOrderMinor?: int, coupon?: Coupon, discountMinor?: int}
     */
    public function validateAndCalculate(?string $code, int $subtotalMinor): array
    {
        $normalized = strtoupper(trim((string) $code));
        if ($normalized === '') {
            return ['valid' => false, 'reason' => 'INVALID_CODE'];
        }

        $coupon = Coupon::query()
            ->where('code', $normalized)
            ->where('active', true)
            ->first();

        if (! $coupon) {
            return ['valid' => false, 'reason' => 'INVALID_CODE'];
        }

        if ($subtotalMinor < $coupon->min_order_minor) {
            return [
                'valid' => false,
                'reason' => 'MIN_ORDER_NOT_MET',
                'minOrderMinor' => $coupon->min_order_minor,
            ];
        }

        $discountMinor = $coupon->type === 'percent'
            ? intdiv($subtotalMinor * $coupon->value, 100)
            : min($coupon->value, $subtotalMinor);

        return [
            'valid' => true,
            'coupon' => $coupon,
            'discountMinor' => $discountMinor,
        ];
    }
}
