<?php

namespace App\Services;

use App\Models\Claim;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class ClaimStatusService
{
    private const TRANSITIONS = [
        'submitted' => ['under_review'],
        'under_review' => ['approved', 'rejected', 'need_info'],
        'need_info' => ['under_review'],
        'approved' => ['paid'],
        'rejected' => [],
        'paid' => [],
    ];

    public function update(Claim $claim, string $status, ?string $note, User $changedBy, ClaimActivityNotifier $notifier): Claim
    {
        if (!in_array($status, self::TRANSITIONS[$claim->status] ?? [], true)) {
            throw ValidationException::withMessages(['status' => 'Invalid status transition.']);
        }
        if (in_array($status, ['rejected', 'need_info'], true) && trim((string) $note) === '') {
            throw ValidationException::withMessages(['note' => 'A note is required for this status.']);
        }

        $fromStatus = $claim->status;
        $updatedClaim = DB::transaction(function () use ($claim, $status, $note, $changedBy, $fromStatus) {
            $claim->update([
                'status' => $status,
                'officer_id' => $changedBy->role === 'officer' ? $changedBy->id : $claim->officer_id,
            ]);
            $claim->statusHistory()->create([
                'from_status' => $fromStatus,
                'to_status' => $status,
                'changed_by' => $changedBy->id,
                'note' => $note,
            ]);
            return $claim->fresh(['policy.customer', 'customer', 'documents', 'statusHistory.changer']);
        });

        $notifier->notify(
            $updatedClaim,
            'Claim status updated',
            "The claim status changed from {$fromStatus} to {$status}." . ($note ? " Note: {$note}" : ''),
            $changedBy
        );

        return $updatedClaim;
    }
}
