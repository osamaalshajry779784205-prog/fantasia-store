<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class OrderResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->order_number,
            'status' => $this->status,
            'paymentMethod' => $this->payment_method,
            'deliveryMethod' => $this->delivery_method,
            'address' => $this->address,
            'couponCode' => $this->coupon_code,
            'giftMessage' => $this->gift_message,
            'subtotalMinor' => $this->subtotal_minor,
            'discountMinor' => $this->discount_minor,
            'giftWrapMinor' => $this->gift_wrap_minor,
            'shippingMinor' => $this->shipping_minor,
            'totalMinor' => $this->total_minor,
            'createdAt' => $this->created_at?->toDateString(),
            'items' => $this->items->map(fn ($it) => [
                'productId' => (string) $it->product_id,
                'sku' => $it->sku,
                'name' => $it->product_name,
                'variantLabel' => $it->variant_label,
                'priceMinor' => $it->unit_price_minor,
                'quantity' => $it->quantity,
            ])->values(),
        ];
    }
}
