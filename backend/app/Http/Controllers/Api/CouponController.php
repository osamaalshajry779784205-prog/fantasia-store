<?php

namespace App\Http\Controllers\Api;

use App\Services\CouponService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CouponController
{
    public function __construct(private readonly CouponService $coupons) {}

    public function validateCode(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'code' => ['required', 'string', 'max:40'],
            'subtotalMinor' => ['required', 'integer', 'min:0'],
        ]);

        $result = $this->coupons->validateAndCalculate(
            $validated['code'],
            (int) $validated['subtotalMinor']
        );

        return response()->json($result);
    }
}
