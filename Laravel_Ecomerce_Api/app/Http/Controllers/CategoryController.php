<?php

namespace App\Http\Controllers;

use App\Models\Category;
use Illuminate\Http\Request;

class CategoryController extends Controller
{
    /**
     * Display a listing of all categories with their products.
     */
    public function index()
    {
        return response()->json([
            'status'     => 'success',
            'message'    => 'Categories fetched successfully',
            'categories' => Category::with('products')->get(),
        ], 200);
    }

    /**
     * Store a new category.
     */
    public function store(Request $request)
    {
        $data = $request->validate([
            'name'        => 'required|string',
            'slug'        => 'required|string|unique:categories,slug',
            'description' => 'nullable|string',
        ]);

        $category = Category::create($data);

        return response()->json([
            'status'   => 'success',
            'message'  => 'Category created successfully',
            'category' => $category,
        ], 201);
    }

    /**
     * Display a single category.
     */
    public function show(string $id)
    {
        $category = Category::with('products')->findOrFail($id);

        return response()->json([
            'status'   => 'success',
            'message'  => 'Category fetched successfully',
            'category' => $category,
        ], 200);
    }

    /**
     * Update a category.
     */
    public function update(Request $request, string $id)
    {
        $category = Category::findOrFail($id);

        $data = $request->validate([
            'name'        => 'required|string',
            'slug'        => 'required|string|unique:categories,slug,' . $id,
            'description' => 'nullable|string',
        ]);

        $category->update($data);

        return response()->json([
            'status'   => 'success',
            'message'  => 'Category updated successfully',
            'category' => $category,
        ], 200);
    }

    /**
     * Delete a category.
     * FIX: was using $category->destroy($id) which is a static call — wrong.
     * Correct method on an instance is $category->delete().
     */
    public function destroy(string $id)
    {
        $category = Category::findOrFail($id);
        $category->delete(); // ← fixed

        return response()->json([
            'status'  => 'success',
            'message' => 'Category deleted successfully',
        ], 200);
    }
}