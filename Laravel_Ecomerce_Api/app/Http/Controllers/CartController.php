<?php

namespace App\Http\Controllers;

use App\Models\CartItem;
use App\Models\Product;
use Illuminate\Http\Request;

class CartController extends Controller
{
    public function index(Request $request)
    {
        $cartItems = CartItem::with('product.productImages')
            ->where('user_id', $request->user()->id)
            ->get();

        return response()->json([
            'status' => 'success',
            'message' => 'Cart loaded successfully',
            'cart' => $cartItems,
        ], 200);
    }

    public function store(Request $request)
    {
        $request->validate([
            'product_id' => 'required|exists:products,id',
            'quantity' => 'required|integer|min:1',
        ]);

        $cartItem = CartItem::where('user_id', $request->user()->id)
            ->where('product_id', $request->product_id)
            ->first();

        if ($cartItem) {
            $cartItem->quantity += $request->quantity;
            $cartItem->save();
        } else {
            $cartItem = CartItem::create([
                'user_id' => $request->user()->id,
                'product_id' => $request->product_id,
                'quantity' => $request->quantity,
            ]);
        }

        $cartItem->load('product');

        return response()->json([
            'status' => 'success',
            'message' => 'Cart item added successfully',
            'cart' => $cartItem,
        ], 201);
    }

    public function update(Request $request, string $id)
    {
        $request->validate([
            'quantity' => 'required|integer|min:0',
        ]);

        $cartItem = CartItem::where('user_id', $request->user()->id)
            ->where('id', $id)
            ->firstOrFail();

        if ($request->quantity <= 0) {
            $cartItem->delete();
            return response()->json([
                'status' => 'success',
                'message' => 'Cart item removed successfully',
            ], 200);
        }

        $cartItem->quantity = $request->quantity;
        $cartItem->save();
        $cartItem->load('product');

        return response()->json([
            'status' => 'success',
            'message' => 'Cart item updated successfully',
            'cart' => $cartItem,
        ], 200);
    }

    public function destroy(Request $request, string $id)
    {
        $cartItem = CartItem::where('user_id', $request->user()->id)
            ->where('id', $id)
            ->firstOrFail();

        $cartItem->delete();

        return response()->json([
            'status' => 'success',
            'message' => 'Cart item removed successfully',
        ], 200);
    }

    public function clear(Request $request)
    {
        CartItem::where('user_id', $request->user()->id)->delete();

        return response()->json([
            'status' => 'success',
            'message' => 'Cart cleared successfully',
        ], 200);
    }
}
