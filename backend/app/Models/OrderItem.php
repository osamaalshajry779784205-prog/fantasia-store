<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class OrderItem extends Model
{
    protected $fillable = [
        'order_id', 'product_id', 'product_variant_id', 'sku',
        'product_name', 'variant_label', 'unit_price_minor', 'quantity',
    ];

    protected function casts(): array
    {
        return [
            'product_name' => 'array',
            'variant_label' => 'array',
            'unit_price_minor' => 'integer',
            'quantity' => 'integer',
        ];
    }

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }
}
