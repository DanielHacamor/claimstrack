<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Claim;
use App\Models\Policy;
use App\Services\ClaimStatusService;
use App\Services\ClaimActivityNotifier;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;

class ClaimController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $data = $request->validate([
            'status' => 'nullable|in:submitted,under_review,need_info,approved,rejected,paid',
            'policy_id' => 'nullable|integer|exists:policies,id',
            'search' => 'nullable|string|max:100',
            'date_from' => 'nullable|date',
            'date_to' => 'nullable|date|after_or_equal:date_from',
            'page' => 'nullable|integer|min:1',
        ]);
        $query=Claim::with(['policy','customer']);
        if ($request->user()->role==='customer') $query->where('customer_id',$request->user()->id);
        if (!empty($data['status'])) $query->where('status',$data['status']);
        if (!empty($data['policy_id'])) $query->where('policy_id',$data['policy_id']);
        if (!empty($data['search'])) {
            $search = $data['search'];
            $query->where(function ($builder) use ($search) {
                $builder->where('claim_number', 'like', "%{$search}%")
                    ->orWhereHas('customer', fn ($customer) => $customer->where('name', 'like', "%{$search}%"))
                    ->orWhereHas('policy', fn ($policy) => $policy->where('policy_number', 'like', "%{$search}%")->orWhere('type', 'like', "%{$search}%"));
            });
        }
        if (!empty($data['date_from'])) $query->whereDate('incident_date', '>=', $data['date_from']);
        if (!empty($data['date_to'])) $query->whereDate('incident_date', '<=', $data['date_to']);
        return response()->json(['success'=>true,'data'=>$query->orderByDesc('id')->paginate(10),'message'=>'Claims retrieved']);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request, ClaimActivityNotifier $notifier)
    {
        $data=$request->validate([
            'policy_id'=>'required|exists:policies,id','incident_date'=>'required|date|before_or_equal:today',
            'description'=>'required|string|min:10','claim_amount'=>'required|numeric|min:0.01'
        ]);
        $policy=Policy::findOrFail($data['policy_id']);
        if ($request->user()->role!=='admin' && $policy->customer_id!==$request->user()->id) {
            return response()->json(['success'=>false,'message'=>'Policy does not belong to you','errors'=>null],403);
        }
        $claim=DB::transaction(function() use($request,$policy,$data){
            $claim=Claim::create([...$data,'customer_id'=>$request->user()->id,'status'=>'submitted']);
            $claim->statusHistory()->create(['from_status'=>null,'to_status'=>'submitted','changed_by'=>$request->user()->id,'note'=>'Claim submitted']);
            return $claim;
        });
        $notifier->notify($claim, 'New claim submitted', 'A new claim has been submitted.', $request->user(), false);
        return response()->json(['success'=>true,'data'=>$claim->load(['policy','customer','documents','statusHistory']),'message'=>'Claim submitted'],201);
    }

    /**
     * Display the specified resource.
     */
    public function show(Request $request, Claim $claim)
    {
        Gate::authorize('view', $claim);
        return response()->json(['success'=>true,'data'=>$claim->load(['policy.customer','customer','officer','documents','statusHistory.changer']),'message'=>'Claim retrieved']);
    }

    public function updateStatus(Request $request, Claim $claim, ClaimStatusService $service, ClaimActivityNotifier $notifier)
    {
        $data=$request->validate([
            'status'=>'required|in:under_review,need_info,approved,rejected,paid',
            'note'=>'nullable|string|max:5000'
        ]);
        $claim=$service->update($claim,$data['status'],$data['note']??null,$request->user(),$notifier);
        return response()->json(['success'=>true,'data'=>$claim,'message'=>'Claim status updated']);
    }
}
