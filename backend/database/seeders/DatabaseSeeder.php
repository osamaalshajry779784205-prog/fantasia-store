<?php

namespace Database\Seeders;

use App\Models\Brand;
use App\Models\Category;
use App\Models\Coupon;
use App\Models\Product;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Demo accounts for local university evaluation (never use in production)
        User::query()->firstOrCreate(
            ['email' => 'admin@demo.test'],
            ['name' => 'مدير المتجر (تجريبي)', 'phone' => '0500000001', 'role' => 'admin', 'password' => Hash::make('AdminDemo123!')]
        );
        User::query()->firstOrCreate(
            ['email' => 'noura@demo.test'],
            ['name' => 'نورة العتيبي', 'phone' => '0501234567', 'role' => 'customer', 'password' => Hash::make('CustomerDemo123!')]
        );

        $brand = Brand::query()->firstOrCreate(
            ['slug' => 'dar-al-anbar'],
            ['name' => ['ar' => 'دار العنبر', 'en' => 'Dar Al Anbar'], 'origin' => ['ar' => 'السعودية', 'en' => 'Saudi Arabia'], 'color' => '#6b3f2a', 'featured' => true]
        );
        $cat = Category::query()->firstOrCreate(
            ['slug' => 'perfume'],
            ['name' => ['ar' => 'العطور', 'en' => 'Perfumes'], 'icon' => 'perfume']
        );

        $product = Product::query()->firstOrCreate(
            ['slug' => 'anbar-royal-edp'],
            [
                'vendor_id' => 'v1',
                'brand_id' => $brand->id,
                'category_id' => $cat->id,
                'name' => ['ar' => 'عنبر رويال', 'en' => 'Anbar Royal'],
                'description' => ['ar' => 'عطر شرقي دافئ يجمع العنبر والعود.', 'en' => 'Warm oriental blend of amber and oud.'],
                'tags' => ['featured', 'bestseller'],
                'rating' => 4.7,
                'review_count' => 128,
            ]
        );

        $product->variants()->firstOrCreate(
            ['sku' => 'AR-EDP-50'],
            ['label' => ['ar' => '50 مل', 'en' => '50 ml'], 'size_ml' => 50, 'price_minor' => 42000, 'compare_at_minor' => 48000, 'stock' => 14]
        );

        Coupon::query()->firstOrCreate(
            ['code' => 'WELCOME10'],
            ['type' => 'percent', 'value' => 10, 'min_order_minor' => 15000, 'active' => true, 'label' => ['ar' => 'خصم 10٪', 'en' => '10% off']]
        );
        Coupon::query()->firstOrCreate(
            ['code' => 'GIFT50'],
            ['type' => 'fixed', 'value' => 5000, 'min_order_minor' => 35000, 'active' => true, 'label' => ['ar' => 'خصم 50 ر.س', 'en' => '50 SAR off']]
        );
    }
}
