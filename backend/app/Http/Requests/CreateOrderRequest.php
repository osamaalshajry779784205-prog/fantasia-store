<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class CreateOrderRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'idempotency_key' => ['required', 'string', 'min:8', 'max:100'],
            'delivery_method' => ['required', 'in:standard,express'],
            'payment_method' => ['required', 'in:cod'],
            'coupon_code' => ['nullable', 'string', 'max:40'],
            'gift_wrap' => ['sometimes', 'boolean'],
            'gift_message' => ['nullable', 'string', 'max:200'],
            'address' => ['required', 'array'],
            'address.fullName' => ['required', 'string', 'min:3', 'max:120'],
            'address.phone' => ['required', 'string', 'regex:/^[0-9+\-\s]{9,14}$/'],
            'address.city' => ['required', 'string', 'min:2', 'max:80'],
            'address.district' => ['required', 'string', 'min:2', 'max:80'],
            'address.street' => ['required', 'string', 'min:4', 'max:190'],
            'items' => ['required', 'array', 'min:1', 'max:50'],
            'items.*.sku' => ['required', 'string', 'max:64'],
            'items.*.quantity' => ['required', 'integer', 'min:1', 'max:50'],
        ];
    }
}
