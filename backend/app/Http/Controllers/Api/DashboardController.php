<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Claim;
use App\Models\Policy;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function stats(Request $request)
    {
        $user = $request->user();
        $claims = Claim::query();
        $policies = Policy::query();

        if ($user->role === 'customer') {
            $claims->where('customer_id', $user->id);
            $policies->where('customer_id', $user->id);
        }

        $activeStatuses = ['submitted', 'under_review', 'need_info'];

        return response()->json([
            'success' => true,
            'data' => [
                'total_paid' => (float) (clone $claims)->where('status', 'paid')->sum('claim_amount'),
                'paid_count' => (clone $claims)->where('status', 'paid')->count(),
                'pending_amount' => (float) (clone $claims)->whereIn('status', $activeStatuses)->sum('claim_amount'),
                'pending_count' => (clone $claims)->whereIn('status', $activeStatuses)->count(),
                'active_policies' => (clone $policies)->where('status', 'active')->count(),
                'active_claims' => (clone $claims)->whereIn('status', $activeStatuses)->count(),
                'approved_count' => (clone $claims)->where('status', 'approved')->count(),
                'total_claims' => (clone $claims)->count(),
                'claim_amount_below_100k' => (clone $claims)->whereIn('status', $activeStatuses)->where('claim_amount', '<', 100000)->count(),
                'claim_amount_100k_to_500k' => (clone $claims)->whereIn('status', $activeStatuses)->whereBetween('claim_amount', [100000, 500000])->count(),
                'active_policy_requests' => (clone $policies)->where('status', 'active')->count(),
                'inactive_policy_requests' => (clone $policies)->whereIn('status', ['expired', 'cancelled'])->count(),
            ],
            'message' => 'Dashboard statistics retrieved',
        ]);
    }
}
