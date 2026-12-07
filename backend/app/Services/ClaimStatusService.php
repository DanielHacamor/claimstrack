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

    public function update(Claim $claim, string $status, ?string $note, User $changedBy): Claim
    {
        if (!in_array($status, self::TRANSITIONS[$claim->status] ?? [], true)) {
            throw ValidationException::withMessages(['status' => 'Invalid status transition.']);
        }
        if (in_array($status, ['rejected', 'need_info'], true) && trim((string) $note) === '') {
            throw ValidationException::withMessages(['note' => 'A note is required for this status.']);
        }

        return DB::transaction(function () use ($claim, $status, $note, $changedBy) {
            $from = $claim->status;
            $claim->update([
                'status' => $status,
                'officer_id' => in_array($changedBy->role, ['officer', 'admin'], true) ? $changedBy->id : $claim->officer_id,
            ]);
            $claim->statusHistory()->create([
                'from_status' => $from,
                'to_status' => $status,
                'changed_by' => $changedBy->id,
                'note' => $note,
            ]);
            return $claim->fresh(['policy.customer', 'customer', 'documents', 'statusHistory.changer']);
        });
    }
}
