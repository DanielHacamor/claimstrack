<?php

namespace App\Policies;

use App\Models\Claim;
use App\Models\User;

class ClaimPolicy
{
    public function view(User $user, Claim $claim): bool
    {
        return in_array($user->role, ['officer', 'admin'], true) || $claim->customer_id === $user->id;
    }
}
