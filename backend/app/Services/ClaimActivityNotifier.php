<?php

namespace App\Services;

use App\Models\Claim;
use App\Models\User;
use App\Notifications\ClaimActivityNotification;
use Illuminate\Support\Facades\Notification;

class ClaimActivityNotifier
{
    public function notify(Claim $claim, string $event, string $summary, ?User $actor = null, bool $includeOfficers = true): void
    {
        $claim->loadMissing(['customer', 'policy', 'officer']);

        $recipientIds = User::query()->where('role', 'admin')->pluck('id')->all();
        $recipientIds[] = $claim->customer_id;

        if ($includeOfficers && $claim->officer && $claim->officer->role === 'officer') {
            $recipientIds[] = $claim->officer->id;
        }

        $recipients = User::query()
            ->whereIn('id', array_unique($recipientIds))
            ->get();

        Notification::send($recipients, new ClaimActivityNotification(
            event: $event,
            claimNumber: $claim->claim_number,
            customerName: $claim->customer->name,
            policyNumber: $claim->policy->policy_number,
            claimStatus: $claim->status,
            summary: $summary,
            actorName: $actor?->name,
        ));
    }
}
