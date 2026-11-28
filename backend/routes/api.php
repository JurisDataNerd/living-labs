<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CampusController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\KknGroupController;
use App\Http\Controllers\Api\LecturerMandateController;
use App\Http\Controllers\Api\MediaController;
use App\Http\Controllers\Api\PresentationController;
use App\Http\Controllers\Api\ProgramController;
use App\Http\Controllers\Api\PublicController;
use App\Http\Controllers\Api\ReportController;
use App\Http\Controllers\Api\StudentTaskController;
use App\Http\Controllers\Api\UserManagementController;
use App\Http\Controllers\Api\VillageController;
use Illuminate\Support\Facades\Route;

Route::prefix('public')->group(function () {
    Route::get('/home', [PublicController::class, 'home']);
    Route::get('/groups', [PublicController::class, 'groups']);
    Route::get('/reports', [PublicController::class, 'reports']);
    Route::get('/reports/{slug}', [PublicController::class, 'reportDetail']);
    Route::get('/reports/{slug}/document', [PublicController::class, 'reportDocument']);
    Route::get('/programs', [PublicController::class, 'programs']);
    Route::get('/programs/{program}', [PublicController::class, 'programDetail']);
    Route::get('/gallery', [PublicController::class, 'gallery']);
    Route::get('/videos', [PublicController::class, 'videos']);
    Route::get('/media/{media}/file', [PublicController::class, 'mediaFile']);
    Route::get('/media/{media}/thumbnail', [PublicController::class, 'mediaThumbnail']);
    Route::get('/presentations', [PublicController::class, 'presentations']);
    Route::get('/presentations/{presentation}', [PublicController::class, 'presentationDetail']);
    Route::get('/presentations/{presentation}/download/{type}', [PublicController::class, 'presentationDownload']);
    Route::get('/search', [PublicController::class, 'search']);
});

Route::post('/auth/login', [AuthController::class, 'login'])->middleware('throttle:10,1');

Route::middleware(['auth:sanctum', 'can:access-portal'])->group(function () {
    Route::get('/auth/me', [AuthController::class, 'me']);
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/student/tasks/{task}/evidence/{type}', [StudentTaskController::class, 'downloadEvidence']);

    Route::middleware('can:manage-student-tasks')->prefix('student')->group(function () {
        Route::get('/tasks', [StudentTaskController::class, 'index']);
        Route::post('/tasks', [StudentTaskController::class, 'store']);
        Route::put('/tasks/{task}', [StudentTaskController::class, 'update']);
        Route::post('/tasks/{task}/toggle-complete', [StudentTaskController::class, 'toggleComplete']);
        Route::post('/tasks/{task}/evidence', [StudentTaskController::class, 'uploadEvidence']);
        Route::delete('/tasks/{task}', [StudentTaskController::class, 'destroy']);
    });

    Route::middleware('can:manage-mandates')->prefix('lecturer')->group(function () {
        Route::get('/students', [LecturerMandateController::class, 'students']);
        Route::get('/mandates', [LecturerMandateController::class, 'index']);
        Route::post('/mandates', [LecturerMandateController::class, 'store']);
        Route::post('/mandates/{task}/verify', [LecturerMandateController::class, 'verify']);
        Route::delete('/mandates/{task}', [LecturerMandateController::class, 'destroy']);
    });
});

Route::middleware(['auth:sanctum', 'can:manage-cms'])->group(function () {
    Route::prefix('admin')->group(function () {
        Route::get('/dashboard', [DashboardController::class, 'index']);
        Route::get('/campuses', [CampusController::class, 'index']);

        Route::middleware('can:manage-campuses')->group(function () {
            Route::apiResource('campuses', CampusController::class)->except(['index', 'show']);
        });

        Route::middleware('can:manage-campus-users')->group(function () {
            Route::get('/users', [UserManagementController::class, 'index']);
            Route::post('/users', [UserManagementController::class, 'store']);
            Route::put('/users/{user}', [UserManagementController::class, 'update']);
            Route::post('/users/{user}/toggle-privilege', [UserManagementController::class, 'togglePrivilege']);
            Route::delete('/users/{user}', [UserManagementController::class, 'destroy']);
        });

        Route::apiResource('villages', VillageController::class);
        Route::apiResource('groups', KknGroupController::class);
        Route::apiResource('categories', CategoryController::class)->except(['show']);
        Route::apiResource('programs', ProgramController::class);

        Route::apiResource('reports', ReportController::class);
        Route::post('reports/{report}/publish', [ReportController::class, 'publish']);
        Route::post('reports/{report}/unpublish', [ReportController::class, 'unpublish']);
        Route::get('reports/{report}/document', [ReportController::class, 'document']);
        Route::post('reports/{report}/process', [ReportController::class, 'process']);
        Route::get('reports/{report}/processing', [ReportController::class, 'processingStatus']);

        Route::apiResource('media', MediaController::class)->except(['show']);
        Route::get('media/{media}/file', [MediaController::class, 'file']);
        Route::get('media/{media}/thumbnail', [MediaController::class, 'thumbnail']);

        Route::apiResource('presentations', PresentationController::class);
        Route::post('presentations/{presentation}/publish', [PresentationController::class, 'publish']);
        Route::post('presentations/{presentation}/unpublish', [PresentationController::class, 'unpublish']);
        Route::post('presentations/{presentation}/export-files', [PresentationController::class, 'uploadExport']);
        Route::get('presentations/{presentation}/download/{type}', [PresentationController::class, 'download']);
        Route::post('ai-studio/generate', [PresentationController::class, 'generateFromReport'])
            ->middleware('throttle:10,1');
    });
});
