<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Order extends Model
{
    protected $fillable = [
        'order_number', 'idempotency_key', 'user_id', 'status', 'payment_method',
        'delivery_method', 'address', 'coupon_code', 'gift_message',
        'subtotal_minor', 'discount_minor', 'gift_wrap_minor', 'shipping_minor', 'total_minor',
    ];

    protected function casts(): array
    {
        return [
            'address' => 'array',
            'subtotal_minor' => 'integer',
            'discount_minor' => 'integer',
            'gift_wrap_minor' => 'integer',
            'shipping_minor' => 'integer',
            'total_minor' => 'integer',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function items(): HasMany
    {
        return $this->hasMany(OrderItem::class);
    }
}
