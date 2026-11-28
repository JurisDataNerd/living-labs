<?php

namespace Tests\Feature;

use App\Models\KknGroup;
use App\Models\Media;
use App\Models\Presentation;
use App\Models\Report;
use App\Models\User;
use App\Models\Village;
use App\Services\AIService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AIStudioTest extends TestCase
{
    use RefreshDatabase;

    public function test_ai_studio_generates_structured_slides_with_warnings_and_relevant_media(): void
    {
        $admin = User::factory()->create(['role' => User::ROLE_ADMIN]);
        $village = Village::create([
            'village_name' => 'Desa Digital',
            'district' => 'Cidadap',
            'regency' => 'Bandung',
            'province' => 'Jawa Barat',
        ]);
        $group = KknGroup::create([
            'group_name' => 'Kelompok 08',
            'academic_year' => '2025/2026',
            'period' => 'Gelombang I',
            'village_id' => $village->id,
            'leader_name' => 'Nadia',
        ]);

        $relevantMedia = Media::create([
            'group_id' => $group->id,
            'file_path' => 'media/images/literasi.jpg',
            'file_type' => Media::TYPE_IMAGE,
            'title' => 'Pelatihan Literasi Digital UMKM',
            'description' => 'Warga belajar pemasaran digital.',
        ]);

        $unrelatedMedia = Media::create([
            'group_id' => $group->id,
            'file_path' => 'media/images/senam.jpg',
            'file_type' => Media::TYPE_IMAGE,
            'title' => 'Senam Pagi Bersama',
            'description' => 'Olahraga rutin minggu pagi.',
        ]);

        $report = Report::create([
            'group_id' => $group->id,
            'title' => 'KKN Literasi Digital Desa',
            'slug' => 'kkn-literasi-digital-desa',
            'processing_status' => Report::PROC_COMPLETED,
            'extracted_text' => "Latar Belakang: Pelaku UMKM membutuhkan literasi digital untuk pemasaran.\n\nKesimpulan: Pendampingan digital meningkatkan pemahaman warga.",
        ]);

        $res = $this->actingAs($admin, 'sanctum')
            ->postJson('/api/admin/ai-studio/generate', [
                'report_id' => $report->id,
            ])
            ->assertCreated()
            ->assertJsonPath('data.status', Presentation::STATUS_DRAFT);

        $data = $res->json('data.presentation_data');
        $this->assertNotEmpty($data['slides']);
        $this->assertNotEmpty($data['warnings']);

        $allMediaIds = collect($data['slides'])->pluck('media_ids')->flatten()->all();
        $this->assertContains($relevantMedia->id, $allMediaIds);
        $this->assertNotContains($unrelatedMedia->id, $allMediaIds);
    }

    public function test_ai_service_sanitizes_html_and_rejects_invalid_payload(): void
    {
        $service = app(AIService::class);

        $sanitized = $service->validateAndNormalize([
            'title' => '<script>alert(1)</script>Presentasi KKN',
            'slides' => [
                [
                    'type' => 'background',
                    'title' => '<b>Latar Belakang</b>',
                    'content' => ['<img src=x onerror=alert(1)>Masalah desa'],
                    'media_ids' => [999],
                ],
            ],
        ], []);

        $this->assertEquals('alert(1)Presentasi KKN', $sanitized['title']);
        $this->assertEquals('Latar Belakang', $sanitized['slides'][0]['title']);
        $this->assertEquals([], $sanitized['slides'][0]['media_ids']);

        $this->expectException(\RuntimeException::class);
        $service->validateAndNormalize(['title' => 'No Slides', 'slides' => []], []);
    }
}
