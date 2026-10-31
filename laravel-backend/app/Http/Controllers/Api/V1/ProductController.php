<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\V1\ProductResource;
use App\Models\Product;
use App\Traits\ApiResponses;
use Illuminate\Support\Facades\DB;

class ProductController extends Controller
{
    use ApiResponses;

    public function index()
    {
        $products = Product::with('category')
            ->paginate(10);

        return $this->ok(
            'Products retrieved successfully',
            ProductResource::collection($products)
        );
    }

    public function show(Product $product)
    {
        $product->load('category');

        return $this->ok(
            'Product retrieved successfully',
            new ProductResource($product)
        );
    }

    public function queries()
    {
        // A. Basic Queries

        $selectNamePrice = Product::select('name', 'price')->get();

        $withCategory = Product::with('category')->get();

        $selectIdNameOrderByPrice = Product::select('id', 'name')
            ->orderBy('price', 'asc')
            ->get();

        $limitFive = Product::limit(5)->get();

        // B. Filtering Queries

        $priceGreaterThanOrEqual3 = Product::where('price', '>=', 3)->get();

        $electronics = Product::whereHas('category', function ($query) {
            $query->where('name', 'Electronics');
        })->get();

        // C. Aggregate Queries

        $sumPrice = round(Product::sum('price'), 2);

        $avgPrice = round(Product::avg('price'), 2);

        $maxPrice = round(Product::max('price'), 2);

        $minPrice = round(Product::min('price'), 2);

        // D. Join and Group Queries

        $totalPricePerCategory = DB::table('products')
            ->join(
                'categories',
                'products.category_id',
                '=',
                'categories.id'
            )
            ->select(
                'categories.name as category',
                DB::raw('ROUND(SUM(products.price), 2) as total_price')
            )
            ->groupBy('categories.id', 'categories.name')
            ->get();

        $averagePricePerCategory = DB::table('products')
            ->join(
                'categories',
                'products.category_id',
                '=',
                'categories.id'
            )
            ->select(
                'categories.name as category',
                DB::raw('ROUND(AVG(products.price), 2) as average_price')
            )
            ->groupBy('categories.id', 'categories.name')
            ->get();

        $minimumPricePerCategory = DB::table('products')
            ->join(
                'categories',
                'products.category_id',
                '=',
                'categories.id'
            )
            ->select(
                'categories.name as category',
                DB::raw('ROUND(MIN(products.price), 2) as minimum_price')
            )
            ->groupBy('categories.id', 'categories.name')
            ->get();

        $averagePriceAscending = DB::table('products')
            ->join(
                'categories',
                'products.category_id',
                '=',
                'categories.id'
            )
            ->select(
                'categories.name as category',
                DB::raw('ROUND(AVG(products.price), 2) as average_price')
            )
            ->groupBy('categories.id', 'categories.name')
            ->orderBy('average_price', 'asc')
            ->get();

        $electronicsAndBooks = DB::table('products')
            ->join(
                'categories',
                'products.category_id',
                '=',
                'categories.id'
            )
            ->whereIn(
                'categories.name',
                ['Electronics', 'Books']
            )
            ->select(
                'categories.name as category',
                DB::raw('ROUND(AVG(products.price), 2) as average_price')
            )
            ->groupBy('categories.id', 'categories.name')
            ->get();

        $queryResults = [
            'select_name_price' => $selectNamePrice,
            'with_category' => $withCategory,
            'select_id_name_order_by_price' => $selectIdNameOrderByPrice,
            'limit_five' => $limitFive,

            'price_greater_than_or_equal_3' => $priceGreaterThanOrEqual3,
            'electronics' => $electronics,

            'sum_price' => $sumPrice,
            'avg_price' => $avgPrice,
            'max_price' => $maxPrice,
            'min_price' => $minPrice,

            'total_price_per_category' => $totalPricePerCategory,
            'average_price_per_category' => $averagePricePerCategory,
            'minimum_price_per_category' => $minimumPricePerCategory,
            'average_price_ascending' => $averagePriceAscending,
            'electronics_and_books' => $electronicsAndBooks,
        ];

        return $this->success(
            'Query results retrieved successfully',
            $queryResults
        );
    }
}