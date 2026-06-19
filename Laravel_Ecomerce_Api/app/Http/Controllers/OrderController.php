<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\Product;
use Illuminate\Http\Request;

class OrderController extends Controller
{
    /**
     * Display a listing of all orders (Admin).
     */
    public function index()
    {
        $orders = Order::orderBy('created_at', 'desc')->get();
        return response()->json([
            'status' => 'success',
            'message' => 'Orders list fetched successfully',
            'orders' => $orders
        ], 200);
    }

    /**
     * Store a newly created order.
     */
    public function store(Request $request)
    {
        $request->validate([
            'user_name' => 'required|string',
            'user_email' => 'required|email',
            'total_price' => 'required|numeric',
            'payment_method' => 'required|string|in:cod,card,paypal,bank_transfer',
            'items' => 'required|array',
            'items.*.id' => 'required|exists:products,id',
            'items.*.quantity' => 'required|integer|min:1',
        ]);

        // Enrich order items with product metadata
        $savedItems = [];
        foreach ($request->items as $item) {
            $product = Product::with('productImages')->find($item['id']);
            if ($product) {
                $item['name'] = $product->name;
                $imageRecord = $product->productImages->first();
                if ($imageRecord && $imageRecord->image_url) {
                    $item['image_url'] = $imageRecord->image_url;
                }
            }
            $savedItems[] = $item;
        }

        // Create the order
        $order = Order::create([
            'user_id' => $request->user() ? $request->user()->id : null,
            'user_name' => $request->user_name,
            'user_email' => $request->user_email,
            'total_price' => $request->total_price,
            'payment_method' => $request->payment_method,
            'status' => 'pending',
            'items' => $savedItems,
        ]);

        // Deduct inventory stock
        foreach ($request->items as $item) {
            $product = Product::find($item['id']);
            if ($product) {
                $product->stock = max(0, $product->stock - $item['quantity']);
                $product->save();
            }
        }

        if ($request->user()) {
            $request->user()->cartItems()->delete();
        }

        return response()->json([
            'status' => 'success',
            'message' => 'Order placed successfully',
            'order' => $order
        ], 201);
    }

    /**
     * Update order status (Admin).
     */
    public function updateStatus(Request $request, string $id)
    {
        $request->validate([
            'status' => 'required|string|in:pending,paid,shipped,completed,cancelled'
        ]);

        $order = Order::findOrFail($id);
        $order->status = $request->status;
        $order->save();

        return response()->json([
            'status' => 'success',
            'message' => 'Order status updated successfully',
            'order' => $order
        ], 200);
    }
}
