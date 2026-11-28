<?php

namespace App\Providers;

use App\Models\User;
use App\Policies\ContentPolicy;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        Gate::define('manage-cms', fn (User $user) => ($user->is_active ?? true) && $user->canManageContent());
        Gate::define('delete-cms', [ContentPolicy::class, 'delete']);
        Gate::define('manage-campuses', fn (User $user) => ($user->is_active ?? true) && $user->isSuperAdmin());
        Gate::define('manage-campus-users', fn (User $user) => ($user->is_active ?? true) && $user->isAdmin());
        Gate::define('manage-mandates', fn (User $user) => ($user->is_active ?? true) && $user->isLecturer());
        Gate::define('manage-student-tasks', fn (User $user) => ($user->is_active ?? true) && $user->isStudent());
        Gate::define('access-portal', fn (User $user) => $user->canAccessPortal());
    }
}
