<?php

namespace Tests\Feature;

use App\Models\KknGroup;
use App\Models\Report;
use App\Models\User;
use App\Models\Village;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class SecurityAuditTest extends TestCase
{
    use RefreshDatabase;

    public function test_non_cms_role_cannot_login_or_access_admin_routes(): void
    {
        $visitor = User::factory()->create([
            'email' => 'visitor@kkn.local',
            'role' => 'visitor',
        ]);

        $this->actingAs($visitor, 'sanctum')
            ->getJson('/api/admin/dashboard')
            ->assertForbidden();
    }

    public function test_draft_report_document_is_protected_from_public_download(): void
    {
        Storage::fake('local');
        Storage::disk('local')->put('reports/secret.pdf', '%PDF-1.4 secret');

        $village = Village::create([
            'village_name' => 'Desa Aman',
            'district' => 'Kec A',
            'regency' => 'Kab B',
            'province' => 'Jawa Barat',
        ]);
        $group = KknGroup::create([
            'group_name' => 'Kelompok 20',
            'academic_year' => '2025/2026',
            'period' => 'Gelombang I',
            'village_id' => $village->id,
            'leader_name' => 'Dina',
        ]);

        Report::create([
            'group_id' => $group->id,
            'title' => 'Laporan Privat',
            'slug' => 'laporan-privat',
            'report_file' => 'reports/secret.pdf',
            'report_mime_type' => 'application/pdf',
            'publication_status' => Report::STATUS_DRAFT,
        ]);

        $this->get('/api/public/reports/laporan-privat/document')->assertNotFound();
    }

    public function test_ai_api_key_is_never_exposed_in_public_or_admin_responses(): void
    {
        config(['ai.api_key' => 'sk-super-secret-key-do-not-leak']);

        $admin = User::factory()->create(['role' => User::ROLE_ADMIN]);

        $publicContent = $this->getJson('/api/public/home')->assertOk()->getContent();
        $adminContent = $this->actingAs($admin, 'sanctum')
            ->getJson('/api/admin/dashboard')
            ->assertOk()
            ->getContent();

        $this->assertStringNotContainsString('sk-super-secret-key-do-not-leak', $publicContent);
        $this->assertStringNotContainsString('sk-super-secret-key-do-not-leak', $adminContent);
    }
}
