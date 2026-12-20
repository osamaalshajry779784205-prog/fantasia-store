<?php

namespace App\Http\Controllers\Api;

use App\Http\Requests\UpdateOrderStatusRequest;
use App\Http\Requests\UpdateVariantStockRequest;
use App\Http\Resources\OrderResource;
use App\Models\AuditLog;
use App\Models\Order;
use App\Models\ProductVariant;
use Illuminate\Http\JsonResponse;

class AdminController
{
    public function orders(): JsonResponse
    {
        return response()->json([
            'orders' => OrderResource::collection(Order::query()->with('items')->latest()->get()),
        ]);
    }

    public function updateOrderStatus(UpdateOrderStatusRequest $request, Order $order): JsonResponse
    {
        $status = $request->validated()['status'];
        $order->update(['status' => $status]);

        AuditLog::query()->create([
            'actor' => $request->user()->email,
            'action' => 'ORDER_STATUS',
            'target' => $order->order_number,
            'detail' => "Status changed to {$status}",
        ]);

        return response()->json(['order' => new OrderResource($order->load('items'))]);
    }

    public function updateVariantStock(UpdateVariantStockRequest $request, string $sku): JsonResponse
    {
        $variant = ProductVariant::query()->where('sku', $sku)->firstOrFail();
        $stock = (int) $request->validated()['stock'];
        $variant->update(['stock' => $stock]);

        AuditLog::query()->create([
            'actor' => $request->user()->email,
            'action' => 'STOCK_UPDATE',
            'target' => $sku,
            'detail' => "Stock updated to {$stock}",
        ]);

        return response()->json(['sku' => $sku, 'stock' => $variant->stock]);
    }

    public function auditLogs(): JsonResponse
    {
        return response()->json([
            'logs' => AuditLog::query()->latest()->limit(100)->get(),
        ]);
    }
}
