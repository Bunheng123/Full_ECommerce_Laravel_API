<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\ProductImage;
use CloudinaryLabs\CloudinaryLaravel\Facades\Cloudinary;
use Exception;
use Illuminate\Http\Request;

class ProductController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $query = Product::with('productImages');
        $isAdmin = $request->user()?->role === 'admin';
        if (! $isAdmin) {
            $query->where('status', 'active');
        }

        $product = $query->get();
        return response()->json([
            'status' => 'success',
            'message' => 'Product list fetched successfully',
            'products' => $product,
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        //
        $data = $request->validate([
            'category_id' => 'required|exists:categories,id',
            'name' => 'required|string',
            'slug' => 'required|string',
            'description' => 'nullable|string',
            'price' => 'required|numeric',
            'stock' => 'required|numeric',
            'status' => 'required|in:active,inactive',

            // image validation
            'images' => 'nullable|array',
            'images.*' => 'image|mimes:jpg,jpeg,png,webp|max:2048',
        ]);

        // create product
        $product = Product::create($data);

        // upload images
        if ($request->hasFile('images')) {
            try {
                $file = $request->file('images');
                foreach ($file as $img) {

                    $upload = Cloudinary::upload(
                        $img->getRealPath(),
                        [
                            'folder' => 'laravel_ecommerce_api/images/products'
                        ]
                    );

                    ProductImage::create([
                        'product_id' => $product->id,
                        'image_url' => $upload->getSecurePath(),
                        'public_id' => $upload->getPublicId(),
                    ]);
                }
            } catch (\Exception $e) {
                return response()->json([
                    'status' => 'error',
                    'message' => 'Image upload failed: ' . $e->getMessage(),
                ], 500);
            }
        }

        // load relationship
        $product->load('productImages');

        return response()->json([
            'status' => 'success',
            'message' => 'Product created successfully',
            'product' => $product,
        ]);
    }

    /**
     * Display the specified resource.
     */
    public function show(Request $request, string $id)
    {
        $query = Product::with('productImages')->where('id', $id);
        $isAdmin = $request->user()?->role === 'admin';
        if (! $isAdmin) {
            $query->where('status', 'active');
        }

        $product = $query->firstOrFail();

        return response()->json([
            'status' => 'success',
            'message' => 'Product list fetched successfully',
            'product' => $product,
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        //
        $product = Product::with('productImages')->findOrFail($id);

        $data = $request->validate([
            'category_id' => 'required|exists:categories,id',
            'name' => 'required|string',
            'slug' => 'required|string',
            'description' => 'nullable|string',
            'price' => 'required|numeric',
            'stock' => 'required|numeric',
            'status' => 'required|in:active,inactive',

            // image validation
            'images' => 'nullable|array',
            'images.*' => 'image|mimes:jpg,jpeg,png,webp|max:2048',
        ]);

        // update product
        $product->update($data);

        // update images
        if ($request->hasFile('images')) {
            foreach ($request->file('images') as $img) {
                $upload = Cloudinary::upload(
                    $img->getRealPath(),
                    [
                        'folder' => 'laravel_ecommerce_api/images/products'
                    ]
                );

                ProductImage::create([
                    'product_id' => $product->id,
                    'image_url' => $upload->getSecurePath(),
                    'public_id' => $upload->getPublicId(),
                ]);
            }
        }
        // load relationship
        $saveProduct = $product->load('productImages');

        return response()->json([
            'status' => 'success',
            'message' => 'Product updated successfully',
            'product' => $saveProduct,
        ]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        //
        $product = Product::with('productImages')->findOrFail($id);
        // delete images
        if ($product->productImages->count() > 0) {
            foreach ($product->productImages as $img) {
                // delete in cloud
                Cloudinary::destroy($img->public_id);
                $img->delete();
            }
        }

        // Delete the product
        $product->delete();

        return response()->json([
            'status' => 'success',
            'message' => 'Product deleted successfully',
        ]);
    }

    public function deleteImage(string $productId, string $imageId)
    {
        $image = ProductImage::where('id', $imageId)
            ->where('product_id', $productId)
            ->firstOrFail();

        if ($image->public_id) {
            Cloudinary::destroy($image->public_id);
        }

        $image->delete();

        return response()->json([
            'status' => 'success',
            'message' => 'Image deleted successfully',
        ]);
    }
}