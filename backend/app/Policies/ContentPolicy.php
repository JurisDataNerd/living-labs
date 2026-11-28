<?php

namespace App\Policies;

use App\Models\User;

class ContentPolicy
{
    public function manage(User $user): bool
    {
        return $user->canManageContent();
    }

    public function delete(User $user): bool
    {
        return $user->isAdmin();
    }
}
