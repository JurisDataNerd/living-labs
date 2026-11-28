<?php

namespace Tests\Feature;

use App\Models\KknGroup;
use App\Models\Report;
use App\Models\User;
use App\Models\Village;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class DocumentProcessingTest extends TestCase
{
    use RefreshDatabase;

    public function test_valid_docx_report_is_extracted_with_metadata(): void
    {
        Storage::fake('local');

        $admin = User::factory()->create(['role' => User::ROLE_ADMIN]);
        $village = Village::create([
            'village_name' => 'Desa Mekar',
            'district' => 'Cimahi',
            'regency' => 'Bandung',
            'province' => 'Jawa Barat',
        ]);
        $group = KknGroup::create([
            'group_name' => 'Kelompok 05',
            'academic_year' => '2025/2026',
            'period' => 'Gelombang I',
            'village_id' => $village->id,
            'leader_name' => 'Dewi',
        ]);

        $tmpDocx = tempnam(sys_get_temp_dir(), 'test_docx_') . '.docx';
        $zip = new \ZipArchive();
        $zip->open($tmpDocx, \ZipArchive::CREATE | \ZipArchive::OVERWRITE);
        $zip->addFromString('[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="xml" ContentType="application/xml"/></Types>');
        $zip->addFromString('word/document.xml', '<?xml version="1.0" encoding="UTF-8"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:r><w:t>Latar Belakang: Desa Mekar membutuhkan literasi digital.</w:t></w:r></w:p><w:p><w:r><w:t>Kesimpulan: Program berjalan sukses.</w:t></w:r></w:p></w:body></w:document>');
        $zip->close();

        $uploaded = new UploadedFile($tmpDocx, 'laporan.docx', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', null, true);

        $createRes = $this->actingAs($admin, 'sanctum')
            ->post('/api/admin/reports', [
                'group_id' => $group->id,
                'title' => 'Laporan DOCX Desa Mekar',
                'report_file' => $uploaded,
            ], ['Accept' => 'application/json'])
            ->assertCreated();

        @unlink($tmpDocx);

        $reportId = $createRes->json('data.id');

        $processRes = $this->actingAs($admin, 'sanctum')
            ->postJson("/api/admin/reports/{$reportId}/process")
            ->assertOk()
            ->assertJsonPath('data.processing_status', Report::PROC_COMPLETED)
            ->assertJsonPath('data.extracted_metadata.source_type', 'docx');

        $this->assertStringContainsString('literasi digital', $processRes->json('data.extracted_text'));
        $this->assertContains('background', $processRes->json('data.extracted_metadata.detected_sections'));
        $this->assertContains('conclusion', $processRes->json('data.extracted_metadata.detected_sections'));
    }

    public function test_processing_empty_report_marks_status_failed(): void
    {
        $admin = User::factory()->create(['role' => User::ROLE_ADMIN]);
        $village = Village::create([
            'village_name' => 'Desa Kosong',
            'district' => 'Kec A',
            'regency' => 'Kab B',
            'province' => 'Jawa Barat',
        ]);
        $group = KknGroup::create([
            'group_name' => 'Kelompok 06',
            'academic_year' => '2025/2026',
            'period' => 'Gelombang I',
            'village_id' => $village->id,
            'leader_name' => 'Rudi',
        ]);

        $report = Report::create([
            'group_id' => $group->id,
            'title' => 'Laporan Tanpa Isi',
            'slug' => 'laporan-tanpa-isi',
        ]);

        $this->actingAs($admin, 'sanctum')
            ->postJson("/api/admin/reports/{$report->id}/process")
            ->assertOk()
            ->assertJsonPath('data.processing_status', Report::PROC_FAILED);
    }
}
