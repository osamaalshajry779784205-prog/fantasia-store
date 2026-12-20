<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProductResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => (string) $this->id,
            'vendorId' => $this->vendor_id,
            'slug' => $this->slug,
            'brandId' => (string) $this->brand_id,
            'category' => $this->category?->slug,
            'name' => $this->name,
            'description' => $this->description,
            'images' => $this->images ?? [],
            'perfume' => $this->perfume_attrs,
            'cosmetic' => $this->cosmetic_attrs,
            'tags' => $this->tags ?? [],
            'giftable' => $this->giftable,
            'rating' => $this->rating,
            'reviewCount' => $this->review_count,
            'variants' => $this->variants->map(fn ($v) => [
                'sku' => $v->sku,
                'sizeMl' => $v->size_ml,
                'label' => $v->label,
                'shade' => $v->shade,
                'packaging' => $v->packaging,
                'priceMinor' => $v->price_minor,
                'compareAtMinor' => $v->compare_at_minor,
                'stock' => $v->stock,
            ])->values(),
        ];
    }
}
