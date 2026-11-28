<?php

namespace Tests\Feature;

use App\Models\KknGroup;
use App\Models\Media;
use App\Models\Presentation;
use App\Models\User;
use App\Models\Village;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PresentationEditorTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_edit_reorder_and_save_presentation_slides(): void
    {
        $admin = User::factory()->create(['role' => User::ROLE_ADMIN]);
        $village = Village::create([
            'village_name' => 'Desa Edit',
            'district' => 'Kec Edit',
            'regency' => 'Kab Edit',
            'province' => 'Jawa Barat',
        ]);
        $group = KknGroup::create([
            'group_name' => 'Kelompok 09',
            'academic_year' => '2025/2026',
            'period' => 'Gelombang I',
            'village_id' => $village->id,
            'leader_name' => 'Tono',
        ]);
        $photo = Media::create([
            'group_id' => $group->id,
            'file_path' => 'media/images/foto.jpg',
            'file_type' => Media::TYPE_IMAGE,
            'title' => 'Foto Kegiatan',
        ]);

        $presentation = Presentation::create([
            'group_id' => $group->id,
            'title' => 'Judul Awal',
            'presentation_data' => [
                'title' => 'Judul Awal',
                'slides' => [
                    ['id' => 's1', 'type' => 'cover', 'layout' => 'title-center', 'title' => 'Cover', 'content' => [], 'media_ids' => []],
                ],
            ],
            'status' => Presentation::STATUS_DRAFT,
        ]);

        $updatedSlides = [
            ['id' => 's1', 'type' => 'cover', 'layout' => 'title-center', 'title' => 'Cover Baru', 'content' => ['Subjudul'], 'media_ids' => []],
            ['id' => 's2', 'type' => 'activity', 'layout' => 'split-media', 'title' => 'Kegiatan Utama', 'content' => ['Pelatihan warga'], 'media_ids' => [$photo->id]],
        ];

        $this->actingAs($admin, 'sanctum')
            ->putJson("/api/admin/presentations/{$presentation->id}", [
                'title' => 'Presentasi Final KKN',
                'presentation_data' => [
                    'title' => 'Presentasi Final KKN',
                    'slides' => $updatedSlides,
                ],
            ])
            ->assertOk()
            ->assertJsonPath('data.title', 'Presentasi Final KKN')
            ->assertJsonCount(2, 'data.presentation_data.slides')
            ->assertJsonPath('data.presentation_data.slides.1.media_ids.0', $photo->id);
    }
}
