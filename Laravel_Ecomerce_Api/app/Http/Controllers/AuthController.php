<?php

namespace App\Http\Controllers;

use App\Models\User;
use CloudinaryLabs\CloudinaryLaravel\Facades\Cloudinary;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    /**
     * Register a new user.
     */
    public function register(Request $request)
    {
        $data = $request->validate([
            'name'     => 'required|string',
            'email'    => 'required|email|unique:users,email',
            'password' => 'required|string|min:4',
            'image'    => 'required|image',
        ]);

        $data['password'] = Hash::make($data['password']);

        if ($request->hasFile('image')) {
            $upload = Cloudinary::upload($request->file('image')->getRealPath(), [
                'folder' => 'laravel_ecommerce_api/images/profile',
            ]);
            $data['image_Url'] = $upload->getSecurePath();
            $data['public_id'] = $upload->getPublicId();
        }

        $user = User::create($data);

        // Create a Sanctum token immediately on register so user is logged in
        $token = $user->createToken('auth-token')->plainTextToken;

        return response()->json([
            'status'  => 'success',
            'message' => 'User registered successfully',
            'token'   => $token,
            'user'    => $user,
        ], 201);
    }

    /**
     * Login and return a Sanctum token.
     */
    public function login(Request $request)
    {
        $data = $request->validate([
            'email'    => 'required|email',
            'password' => 'required|string|min:4',
        ]);

        if (!Auth::attempt($data)) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Invalid email or password',
            ], 401);
        }

        $user = Auth::user();

        // Delete ALL previous tokens for this user so only one active token exists
        $user->tokens()->delete();

        $token = $user->createToken('auth-token')->plainTextToken;

        return response()->json([
            'status'  => 'success',
            'message' => 'Logged in successfully',
            'token'   => $token,
            'user'    => $user,
        ], 200);
    }

    /**
     * Get the currently authenticated user's profile.
     */
    public function getProfile(Request $request)
    {
        return response()->json([
            'status'  => 'success',
            'message' => 'Profile fetched successfully',
            'user'    => $request->user(),
        ], 200);
    }

    /**
     * Logout: delete the current token from personal_access_tokens.
     */
    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'status'  => 'success',
            'message' => 'Logged out successfully',
        ], 200);
    }
}