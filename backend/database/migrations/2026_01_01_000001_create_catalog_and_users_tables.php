<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('users', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('email')->unique();
            $table->string('phone', 20)->nullable();
            $table->enum('role', ['customer', 'admin'])->default('customer');
            $table->string('password');
            $table->rememberToken();
            $table->timestamps();
        });

        Schema::create('brands', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique();
            $table->json('name');
            $table->json('origin')->nullable();
            $table->string('color', 16)->default('#3d2b3d');
            $table->boolean('featured')->default(false);
            $table->timestamps();
        });

        Schema::create('categories', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique();
            $table->json('name');
            $table->string('icon', 32)->nullable();
            $table->timestamps();
        });

        Schema::create('products', function (Blueprint $table) {
            $table->id();
            $table->string('vendor_id', 32)->default('v1')->index(); // multi-vendor ready
            $table->foreignId('brand_id')->constrained()->cascadeOnDelete();
            $table->foreignId('category_id')->constrained()->cascadeOnDelete();
            $table->string('slug')->unique();
            $table->json('name');
            $table->json('description');
            $table->json('images')->nullable();
            $table->json('perfume_attrs')->nullable();
            $table->json('cosmetic_attrs')->nullable();
            $table->json('tags')->nullable();
            $table->boolean('giftable')->default(true);
            $table->decimal('rating', 3, 2)->default(0);
            $table->unsignedInteger('review_count')->default(0);
            $table->timestamps();
        });

        Schema::create('product_variants', function (Blueprint $table) {
            $table->id();
            $table->foreignId('product_id')->constrained()->cascadeOnDelete();
            $table->string('sku', 64)->unique();
            $table->json('label');
            $table->unsignedSmallInteger('size_ml')->nullable();
            $table->json('shade')->nullable();
            $table->string('packaging', 32)->default('standard');
            $table->unsignedBigInteger('price_minor'); // integer minor units (SAR halalas)
            $table->unsignedBigInteger('compare_at_minor')->nullable();
            $table->unsignedInteger('stock')->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('product_variants');
        Schema::dropIfExists('products');
        Schema::dropIfExists('categories');
        Schema::dropIfExists('brands');
        Schema::dropIfExists('users');
    }
};
