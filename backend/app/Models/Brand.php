<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Brand extends Model
{
    protected $fillable = ['slug', 'name', 'origin', 'color', 'featured'];

    protected function casts(): array
    {
        return ['name' => 'array', 'origin' => 'array', 'featured' => 'boolean'];
    }

    public function products(): HasMany
    {
        return $this->hasMany(Product::class);
    }
}
