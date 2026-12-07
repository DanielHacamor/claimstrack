<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Policy;
use Illuminate\Http\Request;

class PolicyController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $query = Policy::with('customer');
        if ($request->user()->role === 'customer') $query->where('customer_id', $request->user()->id);
        return response()->json(['success'=>true,'data'=>$query->orderByDesc('id')->paginate(15),'message'=>'Policies retrieved']);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $data=$request->validate([
            'policy_number'=>'required|string|max:50|unique:policies','customer_id'=>'required|exists:users,id',
            'type'=>'required|in:auto,home,health,life','coverage_amount'=>'required|numeric|min:0',
            'premium'=>'required|numeric|min:0','start_date'=>'required|date','end_date'=>'required|date|after:start_date',
            'status'=>'required|in:active,expired,cancelled'
        ]);
        $policy=Policy::create($data);
        return response()->json(['success'=>true,'data'=>$policy->load('customer'),'message'=>'Policy created'],201);
    }

    /**
     * Display the specified resource.
     */
    public function show(Policy $policy)
    {
        return response()->json(['success'=>true,'data'=>$policy->load('customer'),'message'=>'Policy retrieved']);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Policy $policy)
    {
        $data=$request->validate([
            'policy_number'=>'sometimes|string|max:50|unique:policies,policy_number,'.$policy->id,'customer_id'=>'sometimes|exists:users,id',
            'type'=>'sometimes|in:auto,home,health,life','coverage_amount'=>'sometimes|numeric|min:0','premium'=>'sometimes|numeric|min:0',
            'start_date'=>'sometimes|date','end_date'=>'sometimes|date|after:start_date','status'=>'sometimes|in:active,expired,cancelled'
        ]);
        $policy->update($data);
        return response()->json(['success'=>true,'data'=>$policy->load('customer'),'message'=>'Policy updated']);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Policy $policy)
    {
        $policy->delete();
        return response()->json(['success'=>true,'data'=>null,'message'=>'Policy deleted']);
    }
}
