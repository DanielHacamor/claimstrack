<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function login(Request $request)
    {
        $data = $request->validate(['email'=>'required|email','password'=>'required|string']);
        $user = User::where('email', $data['email'])->first();
        if (!$user || !Hash::check($data['password'], $user->password)) {
            throw ValidationException::withMessages(['email'=>['The provided credentials are incorrect.']]);
        }
        return response()->json(['success'=>true,'data'=>['token'=>$user->createToken('claimtrack')->plainTextToken,'user'=>$user],'message'=>'Login successful']);
    }
    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();
        return response()->json(['success'=>true,'data'=>null,'message'=>'Logged out']);
    }
    public function me(Request $request)
    {
        return response()->json(['success'=>true,'data'=>$request->user(),'message'=>'Authenticated user']);
    }
}
