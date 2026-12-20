<?php

namespace App\Http\Controllers\Api;

use App\Http\Requests\CreateOrderRequest;
use App\Http\Resources\OrderResource;
use App\Models\Order;
use App\Services\OrderService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class OrderController
{
    public function __construct(private readonly OrderService $orders) {}

    public function store(CreateOrderRequest $request): JsonResponse
    {
        $order = $this->orders->createOrder($request->validated(), $request->user('sanctum'));

        return response()->json([
            'order' => new OrderResource($order),
        ], 201);
    }

    public function mine(Request $request): JsonResponse
    {
        $list = Order::query()
            ->with('items')
            ->where('user_id', $request->user()->id)
            ->latest()
            ->get();

        return response()->json([
            'orders' => OrderResource::collection($list),
        ]);
    }

    public function track(string $orderNumber): JsonResponse
    {
        $order = Order::query()
            ->with('items')
            ->where('order_number', $orderNumber)
            ->firstOrFail();

        return response()->json([
            'order' => new OrderResource($order),
        ]);
    }
}
