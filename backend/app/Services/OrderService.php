<?php

namespace App\Services;

use App\Models\AuditLog;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\ProductVariant;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class OrderService
{
    public const GIFT_WRAP_FEE_MINOR = 2500;
    public const STANDARD_SHIPPING_MINOR = 2500;
    public const EXPRESS_SHIPPING_MINOR = 4500;
    public const FREE_SHIPPING_THRESHOLD_MINOR = 25000;

    public function __construct(private readonly CouponService $coupons) {}

    /**
     * Create an order transactionally with pessimistic locking to prevent overselling,
     * server-side price computation (never trusting client prices), and idempotency.
     *
     * @param  array<string, mixed>  $data
     */
    public function createOrder(array $data, ?User $user = null): Order
    {
        $idempotencyKey = (string) $data['idempotency_key'];

        $existing = Order::query()
            ->with('items')
            ->where('idempotency_key', $idempotencyKey)
            ->first();

        if ($existing) {
            return $existing;
        }

        return DB::transaction(function () use ($data, $user, $idempotencyKey): Order {
            // Re-check inside transaction for concurrent retries
            $duplicate = Order::query()
                ->with('items')
                ->where('idempotency_key', $idempotencyKey)
                ->lockForUpdate()
                ->first();

            if ($duplicate) {
                return $duplicate;
            }

            $requestedItems = $data['items'];
            $skus = array_values(array_unique(array_column($requestedItems, 'sku')));
            sort($skus); // Consistent lock order avoids deadlocks

            $variants = ProductVariant::query()
                ->with('product')
                ->whereIn('sku', $skus)
                ->lockForUpdate()
                ->get()
                ->keyBy('sku');

            $subtotalMinor = 0;
            $preparedItems = [];

            foreach ($requestedItems as $line) {
                $sku = (string) $line['sku'];
                $qty = (int) $line['quantity'];
                $variant = $variants->get($sku);

                if (! $variant) {
                    throw ValidationException::withMessages([
                        'items' => ["Unknown SKU: {$sku}"],
                    ]);
                }

                if ($variant->stock < $qty) {
                    throw ValidationException::withMessages([
                        'items' => ["Insufficient stock for SKU {$sku}. Available: {$variant->stock}"],
                    ]);
                }

                // Server-side price ONLY — client prices are never trusted
                $subtotalMinor += $variant->price_minor * $qty;
                $preparedItems[] = ['variant' => $variant, 'quantity' => $qty];
            }

            $discountMinor = 0;
            $appliedCouponCode = null;
            if (! empty($data['coupon_code'])) {
                $check = $this->coupons->validateAndCalculate($data['coupon_code'], $subtotalMinor);
                if (! $check['valid']) {
                    throw ValidationException::withMessages([
                        'coupon_code' => [$check['reason'] ?? 'INVALID_CODE'],
                    ]);
                }
                $discountMinor = (int) $check['discountMinor'];
                $appliedCouponCode = $check['coupon']->code;
            }

            $giftWrapMinor = ! empty($data['gift_wrap']) ? self::GIFT_WRAP_FEE_MINOR : 0;
            $deliveryMethod = $data['delivery_method'] ?? 'standard';
            $shippingMinor = $deliveryMethod === 'express'
                ? self::EXPRESS_SHIPPING_MINOR
                : ($subtotalMinor >= self::FREE_SHIPPING_THRESHOLD_MINOR ? 0 : self::STANDARD_SHIPPING_MINOR);

            $totalMinor = max(0, $subtotalMinor - $discountMinor + $giftWrapMinor + $shippingMinor);

            $order = Order::query()->create([
                'order_number' => 'FS-'.now()->format('Y').'-'.random_int(100000, 999999),
                'idempotency_key' => $idempotencyKey,
                'user_id' => $user?->id,
                'status' => 'confirmed',
                'payment_method' => 'cod',
                'delivery_method' => $deliveryMethod,
                'address' => $data['address'],
                'coupon_code' => $appliedCouponCode,
                'gift_message' => $data['gift_message'] ?? null,
                'subtotal_minor' => $subtotalMinor,
                'discount_minor' => $discountMinor,
                'gift_wrap_minor' => $giftWrapMinor,
                'shipping_minor' => $shippingMinor,
                'total_minor' => $totalMinor,
            ]);

            foreach ($preparedItems as $row) {
                /** @var ProductVariant $variant */
                $variant = $row['variant'];
                $qty = $row['quantity'];

                $variant->decrement('stock', $qty);

                OrderItem::query()->create([
                    'order_id' => $order->id,
                    'product_id' => $variant->product_id,
                    'product_variant_id' => $variant->id,
                    'sku' => $variant->sku,
                    'product_name' => $variant->product->name,
                    'variant_label' => $variant->label,
                    'unit_price_minor' => $variant->price_minor,
                    'quantity' => $qty,
                ]);
            }

            AuditLog::query()->create([
                'actor' => $user?->email ?? 'guest',
                'action' => 'ORDER_CREATE',
                'target' => $order->order_number,
                'detail' => "Total {$totalMinor} minor units (COD)",
            ]);

            return $order->load('items');
        });
    }
}
