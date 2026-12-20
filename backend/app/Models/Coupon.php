<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Coupon extends Model
{
    protected $fillable = ['code', 'type', 'value', 'min_order_minor', 'active', 'label'];

    protected function casts(): array
    {
        return [
            'value' => 'integer',
            'min_order_minor' => 'integer',
            'active' => 'boolean',
            'label' => 'array',
        ];
    }
}
