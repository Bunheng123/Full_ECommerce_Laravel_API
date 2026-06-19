<?php

namespace App\Http\Controllers;

use App\Models\User;
use CloudinaryLabs\CloudinaryLaravel\Facades\Cloudinary;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class UserController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        //
        return response()->json([
            'status' => 'success',
            'message' => 'Users list fetched successfully',
            'users' => User::all()
        ], 200);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        //
        $data = $request->validate([
            'name' => 'required|string',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|string|min:4',
            'image' => 'required|image'
        ]);

        $data['password'] = Hash::make($data['password']);
        // upload image to cloudinary
        if ($request->hasFile('image')) {
            $file = $request->file('image');
            $upload = Cloudinary::upload($file->getRealPath(), [
                'folder' => 'laravel_ecommerce_api/images/profile'
            ]);
            // return image url and public id to database
            $data['image_Url'] = $upload->getSecurePath();
            $data['public_id'] = $upload->getPublicId();
        }

        $user = User::create($data);

        return response()->json([
            'status' => 'success',
            'message' => 'user created success',
            'data' => $user
        ]);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        $user = User::findOrFail($id);
        //
        return response()->json([
            'status' => 'success',
            'message' => 'User details fetched successfully',
            'user' => $user
        ], 200);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        $request->validate([
            'name' => 'required|string',
            'email' => 'required|email|unique:users,email,' . $id,
            'password' => 'nullable|string|min:4',
            'image' => 'nullable|image'
        ]);

        $user = User::findOrFail($id);

        $user->name = $request->name;
        $user->email = $request->email;

        if ($request->filled('password')) {
            $user->password = Hash::make($request->password);
        }

        // delete image from cloudinary
        if ($request->hasFile('image')) {
            if ($user->public_id) {
                Cloudinary::destroy($user->public_id);
            }

            $file = $request->file('image');
            $upload = Cloudinary::upload($file->getRealPath(), [
                'folder' => 'laravel_ecommerce_api/images/profile'
            ]);
            $user->image_Url = $upload->getSecurePath();
            $user->public_id = $upload->getPublicId();
        }

        $user->save();

        return response()->json([
            'status' => 'success',
            'message' => 'user updated successfully',
            'data' => $user
        ]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Request $request, string $id)
    {
        //
        $user = User::findOrFail($id);

        if ((int) $request->user()->id === (int) $user->id) {
            return response()->json([
                'status' => 'error',
                'message' => 'You cannot delete your own account',
            ], 403);
        }

        if ($user && $user->public_id) {
            Cloudinary::destroy($user->public_id);
        }
        $user->delete();

        return response()->json([
            'status' => 'success',
            'message' => 'user delete successfully',
            'data' => $user
        ]);
    }
}
