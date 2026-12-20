<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ProductVariant extends Model
{
    protected $fillable = [
        'product_id', 'sku', 'label', 'size_ml', 'shade', 'packaging',
        'price_minor', 'compare_at_minor', 'stock',
    ];

    protected function casts(): array
    {
        return [
            'label' => 'array',
            'shade' => 'array',
            'price_minor' => 'integer',
            'compare_at_minor' => 'integer',
            'stock' => 'integer',
        ];
    }

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }
}
