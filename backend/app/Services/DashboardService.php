<?php

namespace App\Services;

use App\Models\KknGroup;
use App\Models\Media;
use App\Models\Presentation;
use App\Models\Program;
use App\Models\Report;
use App\Models\User;

class DashboardService
{
    public function getSummary(?User $user = null): array
    {
        $campusId = ($user && !$user->isSuperAdmin()) ? $user->campus_id : null;

        $groupQuery = KknGroup::query()->when($campusId, fn ($q) => $q->where('campus_id', $campusId));
        $reportQuery = Report::query()->when($campusId, fn ($q) => $q->whereHas('group', fn ($g) => $g->where('campus_id', $campusId)));
        $programQuery = Program::query()->when($campusId, fn ($q) => $q->whereHas('group', fn ($g) => $g->where('campus_id', $campusId)));
        $mediaQuery = Media::query()->when($campusId, fn ($q) => $q->whereHas('group', fn ($g) => $g->where('campus_id', $campusId)));
        $presentationQuery = Presentation::query()->when($campusId, fn ($q) => $q->whereHas('group', fn ($g) => $g->where('campus_id', $campusId)));

        $stats = [
            'total_groups' => (clone $groupQuery)->count(),
            'total_reports' => (clone $reportQuery)->count(),
            'total_programs' => (clone $programQuery)->count(),
            'total_photos' => (clone $mediaQuery)->where('file_type', Media::TYPE_IMAGE)->count(),
            'total_videos' => (clone $mediaQuery)->whereIn('file_type', [Media::TYPE_VIDEO, Media::TYPE_VIDEO_URL])->count(),
            'total_presentations' => (clone $presentationQuery)->count(),
        ];

        $recentReports = (clone $reportQuery)
            ->with('group:id,group_name')
            ->latest('updated_at')
            ->limit(5)
            ->get()
            ->map(fn (Report $r) => [
                'type' => 'report',
                'id' => $r->id,
                'title' => $r->title,
                'status' => $r->publication_status,
                'context' => $r->group?->group_name,
                'timestamp' => $r->updated_at?->toIso8601String(),
            ]);

        $recentMedia = (clone $mediaQuery)
            ->with('group:id,group_name')
            ->latest('created_at')
            ->limit(5)
            ->get()
            ->map(fn (Media $m) => [
                'type' => 'media',
                'id' => $m->id,
                'title' => $m->title,
                'status' => $m->file_type,
                'context' => $m->group?->group_name,
                'timestamp' => $m->created_at?->toIso8601String(),
            ]);

        $recentActivities = $recentReports
            ->concat($recentMedia)
            ->sortByDesc('timestamp')
            ->values()
            ->take(8);

        return [
            'stats' => $stats,
            'recent_activities' => $recentActivities,
        ];
    }
}
