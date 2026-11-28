<?php

namespace Tests\Feature;

use App\Models\KknGroup;
use App\Models\Presentation;
use App\Models\User;
use App\Models\Village;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class PresentationExportTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_save_and_download_exported_pdf_and_draft_is_hidden_publicly(): void
    {
        Storage::fake('local');

        $admin = User::factory()->create(['role' => User::ROLE_ADMIN]);
        $village = Village::create([
            'village_name' => 'Desa Ekspor',
            'district' => 'Kec A',
            'regency' => 'Kab B',
            'province' => 'Jawa Barat',
        ]);
        $group = KknGroup::create([
            'group_name' => 'Kelompok 11',
            'academic_year' => '2025/2026',
            'period' => 'Gelombang I',
            'village_id' => $village->id,
            'leader_name' => 'Sari',
        ]);

        $presentation = Presentation::create([
            'group_id' => $group->id,
            'title' => 'Presentasi Ekspor',
            'status' => Presentation::STATUS_DRAFT,
        ]);

        $pdfContent = "%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF";
        $pdfFile = UploadedFile::fake()->createWithContent('deck.pdf', $pdfContent);

        $this->actingAs($admin, 'sanctum')
            ->post("/api/admin/presentations/{$presentation->id}/export-files", [
                'pdf_file' => $pdfFile,
            ], ['Accept' => 'application/json'])
            ->assertOk();

        $this->actingAs($admin, 'sanctum')
            ->get("/api/admin/presentations/{$presentation->id}/download/pdf")
            ->assertOk();

        $this->get("/api/public/presentations/{$presentation->id}/download/pdf")
            ->assertNotFound();

        $this->actingAs($admin, 'sanctum')
            ->postJson("/api/admin/presentations/{$presentation->id}/publish")
            ->assertOk();

        $this->get("/api/public/presentations/{$presentation->id}/download/pdf")
            ->assertOk();
    }
}
