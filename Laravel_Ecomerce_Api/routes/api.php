<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\OrderController;
use App\Http\Controllers\CartController;
use Illuminate\Support\Facades\Route;

// ─── Public Auth Routes ───────────────────────────────────────────────────────
Route::post('/auth/register', [AuthController::class, 'register']);
Route::post('/auth/login',    [AuthController::class, 'login']);

// ─── Public Browse Routes ─────────────────────────────────────────────────────
Route::get('/products',       [ProductController::class, 'index']);
Route::get('/products/{id}',  [ProductController::class, 'show']);
Route::get('/categories',     [CategoryController::class, 'index']);

// ─── Protected: Any Logged-in User ───────────────────────────────────────────
Route::middleware('auth:sanctum')->group(function () {

    // Auth
    Route::post('/auth/logout',  [AuthController::class, 'logout']);
    Route::get('/auth/profile',  [AuthController::class, 'getProfile']);

    // User profile
    Route::prefix('user')->group(function () {
        Route::get('profile',          [UserController::class, 'show'])->defaults('id', null);
        Route::put('profile/{id}',     [UserController::class, 'update']);
        Route::get('products',         [ProductController::class, 'index']);
        Route::get('products/{id}',    [ProductController::class, 'show']);
        Route::get('cart',             [CartController::class, 'index']);
        Route::post('cart',            [CartController::class, 'store']);
        Route::put('cart/{id}',        [CartController::class, 'update']);
        Route::delete('cart/{id}',     [CartController::class, 'destroy']);
        Route::delete('cart',          [CartController::class, 'clear']);
        Route::post('orders',          [OrderController::class, 'store']);
    });
});

// ─── Protected: Admin Only ────────────────────────────────────────────────────
Route::middleware(['auth:sanctum', 'role'])->prefix('admin')->group(function () {

    Route::apiResource('users',      UserController::class);
    Route::apiResource('categories', CategoryController::class);
    Route::apiResource('products',   ProductController::class);
    Route::delete('products/{productId}/images/{imageId}', [ProductController::class, 'deleteImage']);

    Route::get('orders',             [OrderController::class, 'index']);
    Route::put('orders/{id}',        [OrderController::class, 'updateStatus']);
});