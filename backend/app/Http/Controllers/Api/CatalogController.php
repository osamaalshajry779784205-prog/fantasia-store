<?php

namespace App\Http\Controllers\Api;

use App\Http\Resources\ProductResource;
use App\Models\Brand;
use App\Models\Category;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CatalogController
{
    public function home(): JsonResponse
    {
        $products = Product::query()->with(['brand', 'category', 'variants'])->get();

        return response()->json([
            'categories' => Category::all(),
            'brands' => Brand::query()->where('featured', true)->get(),
            'featured' => ProductResource::collection($products->filter(fn ($p) => in_array('featured', $p->tags ?? [], true))->values()),
            'bestSellers' => ProductResource::collection($products->filter(fn ($p) => in_array('bestseller', $p->tags ?? [], true))->values()),
            'newArrivals' => ProductResource::collection($products->filter(fn ($p) => in_array('new', $p->tags ?? [], true))->values()),
            'offers' => ProductResource::collection($products->filter(fn ($p) => in_array('offer', $p->tags ?? [], true))->values()),
        ]);
    }

    public function taxonomy(): JsonResponse
    {
        return response()->json([
            'brands' => Brand::all(),
            'categories' => Category::all(),
        ]);
    }

    public function index(Request $request): JsonResponse
    {
        $query = Product::query()->with(['brand', 'category', 'variants']);

        if ($category = $request->string('category')->toString()) {
            $query->whereHas('category', fn ($q) => $q->where('slug', $category));
        }
        if ($brand = $request->string('brand')->toString()) {
            $query->whereHas('brand', fn ($q) => $q->where('slug', $brand));
        }
        if ($request->boolean('inStock')) {
            $query->whereHas('variants', fn ($q) => $q->where('stock', '>', 0));
        }
        if ($rating = $request->float('rating')) {
            $query->where('rating', '>=', $rating);
        }
        if ($q = trim($request->string('q')->toString())) {
            $query->where(function ($sub) use ($q) {
                $sub->where('name->ar', 'like', "%{$q}%")
                    ->orWhere('name->en', 'like', "%{$q}%");
            });
        }

        $perPage = min(50, max(1, $request->integer('perPage', 12)));
        $paginator = $query->paginate($perPage);

        return response()->json([
            'items' => ProductResource::collection($paginator->items()),
            'meta' => [
                'total' => $paginator->total(),
                'page' => $paginator->currentPage(),
                'perPage' => $paginator->perPage(),
                'lastPage' => $paginator->lastPage(),
            ],
        ]);
    }

    public function show(string $slug): JsonResponse
    {
        $product = Product::query()
            ->with(['brand', 'category', 'variants', 'reviews' => fn ($q) => $q->where('status', 'approved')])
            ->where('slug', $slug)
            ->firstOrFail();

        $related = Product::query()
            ->with(['brand', 'category', 'variants'])
            ->where('category_id', $product->category_id)
            ->whereKeyNot($product->id)
            ->limit(4)
            ->get();

        return response()->json([
            'product' => new ProductResource($product),
            'brand' => $product->brand,
            'reviews' => $product->reviews,
            'related' => ProductResource::collection($related),
            'completeTheLook' => [],
        ]);
    }
}
