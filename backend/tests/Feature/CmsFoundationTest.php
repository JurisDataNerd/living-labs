<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\KknGroup;
use App\Models\User;
use App\Models\Village;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class CmsFoundationTest extends TestCase
{
    use RefreshDatabase;

    public function test_unauthorized_user_cannot_access_admin_dashboard(): void
    {
        $this->getJson('/api/admin/dashboard')->assertUnauthorized();
    }

    public function test_admin_can_login_and_access_dashboard(): void
    {
        $admin = User::factory()->create([
            'email' => 'admin@kkn.local',
            'password' => Hash::make('secret123'),
            'role' => User::ROLE_ADMIN,
        ]);

        $login = $this->postJson('/api/auth/login', [
            'email' => 'admin@kkn.local',
            'password' => 'secret123',
        ])->assertOk();

        $token = $login->json('token');

        $this->withToken($token)
            ->getJson('/api/admin/dashboard')
            ->assertOk()
            ->assertJsonStructure([
                'stats' => [
                    'total_groups',
                    'total_reports',
                    'total_programs',
                    'total_photos',
                    'total_videos',
                    'total_presentations',
                ],
                'recent_activities',
            ]);
    }

    public function test_admin_can_create_report_with_pdf_and_rejects_invalid_file(): void
    {
        Storage::fake('local');

        $admin = User::factory()->create(['role' => User::ROLE_ADMIN]);
        $village = Village::create([
            'village_name' => 'Desa Mandiri',
            'district' => 'Kecamatan Satu',
            'regency' => 'Kabupaten Dua',
            'province' => 'Jawa Barat',
        ]);
        $group = KknGroup::create([
            'group_name' => 'Kelompok 01',
            'academic_year' => '2025/2026',
            'period' => 'Gelombang I',
            'village_id' => $village->id,
            'leader_name' => 'Budi',
        ]);
        $category = Category::create([
            'name' => 'Pendidikan',
            'slug' => 'pendidikan',
        ]);

        $invalidFile = UploadedFile::fake()->create('script.php', 10, 'application/x-php');
        $this->actingAs($admin, 'sanctum')
            ->post('/api/admin/reports', [
                'group_id' => $group->id,
                'title' => 'Laporan Tidak Valid',
                'report_file' => $invalidFile,
            ], ['Accept' => 'application/json'])
            ->assertStatus(422);

        $pdfHeader = "%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF";
        $validPdf = UploadedFile::fake()->createWithContent('laporan.pdf', $pdfHeader);

        $response = $this->actingAs($admin, 'sanctum')
            ->post('/api/admin/reports', [
                'group_id' => $group->id,
                'title' => 'Laporan KKN Desa Mandiri',
                'abstract' => 'Ringkasan kegiatan KKN.',
                'category_ids' => [$category->id],
                'report_file' => $validPdf,
            ], ['Accept' => 'application/json'])
            ->assertCreated();

        $reportId = $response->json('data.id');

        $this->actingAs($admin, 'sanctum')
            ->postJson("/api/admin/reports/{$reportId}/publish")
            ->assertOk()
            ->assertJsonPath('data.publication_status', 'published');
    }

    public function test_admin_can_upload_photo_and_rejects_invalid_media(): void
    {
        Storage::fake('local');

        $admin = User::factory()->create(['role' => User::ROLE_ADMIN]);
        $village = Village::create([
            'village_name' => 'Desa Maju',
            'district' => 'Kecamatan A',
            'regency' => 'Kabupaten B',
            'province' => 'Jawa Tengah',
        ]);
        $group = KknGroup::create([
            'group_name' => 'Kelompok 02',
            'academic_year' => '2025/2026',
            'period' => 'Gelombang I',
            'village_id' => $village->id,
            'leader_name' => 'Siti',
        ]);

        $badFile = UploadedFile::fake()->create('malware.exe', 10, 'application/x-msdownload');
        $this->actingAs($admin, 'sanctum')
            ->post('/api/admin/media', [
                'group_id' => $group->id,
                'files' => [$badFile],
            ], ['Accept' => 'application/json'])
            ->assertStatus(422);

        $image = UploadedFile::fake()->image('kegiatan.jpg', 800, 600);
        $this->actingAs($admin, 'sanctum')
            ->post('/api/admin/media', [
                'group_id' => $group->id,
                'title' => 'Sosialisasi Warga',
                'files' => [$image],
            ], ['Accept' => 'application/json'])
            ->assertCreated()
            ->assertJsonPath('data.0.file_type', 'image');
    }
}
