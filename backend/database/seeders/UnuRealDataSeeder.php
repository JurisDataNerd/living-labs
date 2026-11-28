<?php

namespace Database\Seeders;

use App\Models\Campus;
use App\Models\Category;
use App\Models\KknGroup;
use App\Models\Program;
use App\Models\Report;
use App\Models\StudentTask;
use App\Models\User;
use App\Models\Village;
use App\Services\DocumentProcessingService;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class UnuRealDataSeeder extends Seeder
{
    public function run(): void
    {
        $unu = Campus::firstOrCreate(
            ['code' => 'unu-jogja'],
            ['name' => 'UNU Jogja', 'description' => 'Universitas Nahdlatul Ulama Yogyakarta']
        );

        $village = Village::firstOrCreate(
            ['village_name' => 'Banda Neira', 'district' => 'Kepulauan Banda'],
            [
                'regency' => 'Kabupaten Maluku Tengah',
                'province' => 'Maluku',
                'description' => 'Wilayah implementasi Ekosistem Digital Banda Neira untuk komoditas Pala Banda, Fuli Merah, Cengkeh, dan Perikanan.',
            ]
        );

        $group = KknGroup::firstOrCreate(
            ['group_name' => 'KKN UNU Jogja — Ekosistem Digital Banda Neira', 'academic_year' => '2025/2026'],
            [
                'period' => 'Fasttrack 14 Hari',
                'village_id' => $village->id,
                'campus_id' => $unu->id,
                'description' => 'Implementasi Sistem Ketertelusuran Berbasis Blockchain & PostGIS untuk komoditas Rempah dan Perikanan Kepulauan Banda.',
                'leader_name' => 'Khoirul Anam',
                'status' => 'active',
            ]
        );

        User::updateOrCreate(
            ['email' => 'admin.unu@kkn.local'],
            [
                'name' => 'Admin Kampus UNU Jogja',
                'password' => Hash::make('AdminUNU2026!'),
                'role' => User::ROLE_ADMIN,
                'campus_id' => $unu->id,
                'is_active' => true,
            ]
        );

        User::updateOrCreate(
            ['email' => 'editor.unu@kkn.local'],
            [
                'name' => 'Editor UNU Jogja',
                'password' => Hash::make('EditorUNU2026!'),
                'role' => User::ROLE_EDITOR,
                'campus_id' => $unu->id,
                'is_active' => true,
            ]
        );

        $lecturer = User::updateOrCreate(
            ['email' => 'dosen.unu@kkn.local'],
            [
                'name' => 'Muhammad Restiadi (Dosen UNU)',
                'password' => Hash::make('DosenUNU2026!'),
                'role' => User::ROLE_LECTURER,
                'campus_id' => $unu->id,
                'is_active' => true,
            ]
        );

        $student = User::updateOrCreate(
            ['email' => 'khoirul.anam@unu.kkn.local'],
            [
                'name' => 'Khoirul Anam',
                'password' => Hash::make('MahasiswaUNU2026!'),
                'role' => User::ROLE_STUDENT,
                'campus_id' => $unu->id,
                'group_id' => $group->id,
                'is_active' => true,
            ]
        );

        $techCategory = Category::firstOrCreate(
            ['slug' => 'teknologi-digitalisasi'],
            ['name' => 'Teknologi & Digitalisasi', 'description' => 'Program literasi digital dan sistem informasi desa.']
        );

        $program = Program::firstOrCreate(
            ['group_id' => $group->id, 'title' => 'Sistem Ketertelusuran Blockchain Ekosistem Digital Banda Neira'],
            [
                'description' => 'Pembangunan Paspor Digital Komoditas Banda berbasis PostGIS dan Blockchain EVM untuk Pala Banda, Fuli Merah, Cengkeh, dan Ikan Asar.',
                'objectives' => 'Menjamin keaslian asal petak kebun/zona tangkap dan integritas sertifikasi Indikasi Geografis.',
                'implementation_date' => '2026-11-27',
                'results' => '14 dokumen teknis, smart contract BandaTraceabilityRegistry.sol, 10 simulasi transaksi testnet, dan API traceability.',
                'impact' => 'Meningkatkan kepercayaan pasar ekspor dan melindungi petani serta nelayan tradisional dari pemalsuan komoditas.',
            ]
        );

        $pdfDir = base_path('../pdf');
        $pdfFiles = glob($pdfDir . '/*.pdf') ?: [];
        sort($pdfFiles);

        $processor = app(DocumentProcessingService::class);

        foreach ($pdfFiles as $index => $sourcePath) {
            $baseName = pathinfo($sourcePath, PATHINFO_FILENAME);
            $cleanTitle = Str::title(str_replace('_', ' ', preg_replace('/^\d+_/', '', $baseName)));
            $slug = Str::slug($baseName);

            $existing = Report::where('slug', $slug)->first();
            if ($existing) {
                continue;
            }

            $storagePath = 'reports/' . basename($sourcePath);
            Storage::disk('local')->put($storagePath, file_get_contents($sourcePath));

            $report = Report::create([
                'group_id' => $group->id,
                'title' => $cleanTitle,
                'slug' => $slug,
                'abstract' => "Dokumen {$cleanTitle} — Sistem Ketertelusuran Berbasis Blockchain Ekosistem Digital Banda Neira oleh Khoirul Anam.",
                'report_file' => $storagePath,
                'report_mime_type' => 'application/pdf',
                'publication_status' => Report::STATUS_PUBLISHED,
                'published_at' => now(),
            ]);

            $report->categories()->sync([$techCategory->id]);
            $processor->process($report);

            if ($index < 3) {
                $evidencePath = 'task-evidence/report/' . basename($sourcePath);
                Storage::disk('local')->put($evidencePath, file_get_contents($sourcePath));

                StudentTask::firstOrCreate(
                    ['user_id' => $student->id, 'title' => $cleanTitle],
                    [
                        'assigned_by' => $index === 0 ? $lecturer->id : null,
                        'campus_id' => $unu->id,
                        'group_id' => $group->id,
                        'program_id' => $program->id,
                        'is_mandate' => $index === 0,
                        'plan_notes' => "Deliverable: " . basename($sourcePath),
                        'status' => StudentTask::STATUS_IN_PROGRESS,
                        'submission_report_path' => $evidencePath,
                        'verification_status' => StudentTask::VERIFY_PENDING,
                    ]
                );
            }
        }
    }
}
