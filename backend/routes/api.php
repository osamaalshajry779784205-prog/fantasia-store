<?php

use App\Http\Controllers\Api\AdminController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CatalogController;
use App\Http\Controllers\Api\CouponController;
use App\Http\Controllers\Api\OrderController;
use Illuminate\Support\Facades\Route;

// Public catalog & tracking routes
Route::get('/home', [CatalogController::class, 'home']);
Route::get('/taxonomy', [CatalogController::class, 'taxonomy']);
Route::get('/products', [CatalogController::class, 'index']);
Route::get('/products/{slug}', [CatalogController::class, 'show']);
Route::post('/coupons/validate', [CouponController::class, 'validateCode']);
Route::post('/orders', [OrderController::class, 'store']);
Route::get('/orders/track/{orderNumber}', [OrderController::class, 'track']);

// Rate-limited authentication routes
Route::middleware('throttle:auth')->group(function () {
    Route::post('/auth/register', [AuthController::class, 'register']);
    Route::post('/auth/login', [AuthController::class, 'login']);
});

// Authenticated customer routes
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/auth/me', [AuthController::class, 'me']);
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/account/orders', [OrderController::class, 'mine']);
});

// Admin-only routes (server-side Gate authorization)
Route::prefix('admin')->middleware(['auth:sanctum', 'can:admin'])->group(function () {
    Route::get('/orders', [AdminController::class, 'orders']);
    Route::patch('/orders/{order}/status', [AdminController::class, 'updateOrderStatus']);
    Route::patch('/variants/{sku}/stock', [AdminController::class, 'updateVariantStock']);
    Route::get('/audit-logs', [AdminController::class, 'auditLogs']);
});
