<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class UserController extends Controller
{
    public function index()
    {
        return response()->json(['success'=>true,'data'=>User::orderBy('name')->paginate(15),'message'=>'Users retrieved']);
    }
    public function store(Request $request)
    {
        $data=$request->validate([
            'name'=>'required|string|max:255','email'=>'required|email|unique:users,email','password'=>'required|string|min:8',
            'role'=>'required|in:customer,officer,admin','phone'=>'nullable|string|max:30'
        ]);
        $data['password']=Hash::make($data['password']);
        $user=User::create($data);
        return response()->json(['success'=>true,'data'=>$user,'message'=>'User created'],201);
    }
    public function update(Request $request, User $user)
    {
        $data=$request->validate([
            'name'=>'sometimes|string|max:255','email'=>'sometimes|email|unique:users,email,'.$user->id,
            'password'=>'sometimes|string|min:8','role'=>'sometimes|in:customer,officer,admin','phone'=>'nullable|string|max:30'
        ]);
        if(isset($data['password'])) $data['password']=Hash::make($data['password']);
        $user->update($data);
        return response()->json(['success'=>true,'data'=>$user,'message'=>'User updated']);
    }
    public function destroy(User $user)
    {
        $user->delete();
        return response()->json(['success'=>true,'data'=>null,'message'=>'User deleted']);
    }
}
