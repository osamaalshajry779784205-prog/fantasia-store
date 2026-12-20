<?php

namespace Tests\Feature;

use App\Models\Brand;
use App\Models\Category;
use App\Models\Coupon;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CheckoutSecurityTest extends TestCase
{
    use RefreshDatabase;

    private function seedProductWithStock(int $stock = 2, int $priceMinor = 42000): ProductVariant
    {
        $brand = Brand::query()->create(['slug' => 'dar', 'name' => ['ar' => 'دار', 'en' => 'Dar']]);
        $cat = Category::query()->create(['slug' => 'perfume', 'name' => ['ar' => 'عطور', 'en' => 'Perfumes']]);
        $product = Product::query()->create([
            'vendor_id' => 'v1',
            'brand_id' => $brand->id,
            'category_id' => $cat->id,
            'slug' => 'anbar-royal-edp',
            'name' => ['ar' => 'عنبر رويال', 'en' => 'Anbar Royal'],
            'description' => ['ar' => 'وصف', 'en' => 'Desc'],
        ]);

        return $product->variants()->create([
            'sku' => 'AR-EDP-50',
            'label' => ['ar' => '50 مل', 'en' => '50 ml'],
            'size_ml' => 50,
            'price_minor' => $priceMinor,
            'stock' => $stock,
        ]);
    }

    public function test_order_uses_server_price_and_is_idempotent(): void
    {
        $variant = $this->seedProductWithStock(stock: 5, priceMinor: 42000);
        Coupon::query()->create(['code' => 'WELCOME10', 'type' => 'percent', 'value' => 10, 'min_order_minor' => 15000, 'active' => true]);

        $payload = [
            'idempotency_key' => 'idem-unique-12345',
            'delivery_method' => 'standard',
            'payment_method' => 'cod',
            'coupon_code' => 'WELCOME10',
            'address' => ['fullName' => 'Noura Test', 'phone' => '0501234567', 'city' => 'Riyadh', 'district' => 'Olaya', 'street' => 'King Fahd 10'],
            'items' => [['sku' => 'AR-EDP-50', 'quantity' => 1, 'priceMinor' => 1]], // tampered client price ignored
        ];

        $first = $this->postJson('/api/orders', $payload)->assertCreated();
        $this->assertSame(37800, $first->json('order.totalMinor'));
        $this->assertSame(4, $variant->fresh()->stock);

        // Retry with same idempotency_key must NOT deduct stock twice
        $second = $this->postJson('/api/orders', $payload)->assertCreated();
        $this->assertSame($first->json('order.id'), $second->json('order.id'));
        $this->assertSame(4, $variant->fresh()->stock);
    }

    public function test_prevents_overselling_when_stock_is_exhausted(): void
    {
        $this->seedProductWithStock(stock: 1, priceMinor: 42000);

        $base = [
            'delivery_method' => 'standard',
            'payment_method' => 'cod',
            'address' => ['fullName' => 'Faisal', 'phone' => '0551234567', 'city' => 'Jeddah', 'district' => 'Rawdah', 'street' => 'Main St 5'],
            'items' => [['sku' => 'AR-EDP-50', 'quantity' => 1]],
        ];

        $this->postJson('/api/orders', [...$base, 'idempotency_key' => 'idem-stock-1'])->assertCreated();
        $this->postJson('/api/orders', [...$base, 'idempotency_key' => 'idem-stock-2'])->assertStatus(422);
    }

    public function test_admin_routes_enforce_server_side_authorization(): void
    {
        $customer = User::query()->create(['name' => 'C', 'email' => 'c@test.local', 'role' => 'customer', 'password' => 'secret123']);
        $admin = User::query()->create(['name' => 'A', 'email' => 'a@test.local', 'role' => 'admin', 'password' => 'secret123']);

        $this->actingAs($customer, 'sanctum')->getJson('/api/admin/orders')->assertForbidden();
        $this->actingAs($admin, 'sanctum')->getJson('/api/admin/orders')->assertOk();
    }
}
