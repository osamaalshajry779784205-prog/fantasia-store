<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Product extends Model
{
    protected $fillable = [
        'vendor_id', 'brand_id', 'category_id', 'slug', 'name', 'description',
        'images', 'perfume_attrs', 'cosmetic_attrs', 'tags', 'giftable', 'rating', 'review_count',
    ];

    protected function casts(): array
    {
        return [
            'name' => 'array',
            'description' => 'array',
            'images' => 'array',
            'perfume_attrs' => 'array',
            'cosmetic_attrs' => 'array',
            'tags' => 'array',
            'giftable' => 'boolean',
            'rating' => 'float',
        ];
    }

    public function brand(): BelongsTo
    {
        return $this->belongsTo(Brand::class);
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function variants(): HasMany
    {
        return $this->hasMany(ProductVariant::class);
    }

    public function reviews(): HasMany
    {
        return $this->hasMany(Review::class);
    }
}
