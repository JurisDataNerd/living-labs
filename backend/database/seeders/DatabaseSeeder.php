<?php

namespace Database\Seeders;

use App\Models\Campus;
use App\Models\Category;
use App\Models\KknGroup;
use App\Models\User;
use App\Models\Village;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $campusesData = [
            ['name' => 'UNU Jogja', 'code' => 'unu-jogja', 'description' => 'Universitas Nahdlatul Ulama Yogyakarta'],
            ['name' => 'UBN', 'code' => 'ubn', 'description' => 'Universitas Banten / UBN'],
            ['name' => 'UGM', 'code' => 'ugm', 'description' => 'Universitas Gadjah Mada'],
            ['name' => 'UNPATTI', 'code' => 'umpati', 'description' => 'Universitas Pattimura (UNPATTI)'],
        ];

        $campuses = [];
        foreach ($campusesData as $item) {
            $campuses[$item['code']] = Campus::firstOrCreate(['code' => $item['code']], $item);
        }

        User::updateOrCreate(
            ['email' => 'superadmin@kkn.local'],
            [
                'name' => 'Super Administrator',
                'password' => Hash::make('SuperAdmin2026!'),
                'role' => User::ROLE_SUPER_ADMIN,
                'campus_id' => null,
                'is_active' => true,
            ]
        );

        User::updateOrCreate(
            ['email' => 'admin@kkn.local'],
            [
                'name' => 'Admin Kampus UBN',
                'password' => Hash::make('AdminKKN2026!'),
                'role' => User::ROLE_ADMIN,
                'campus_id' => $campuses['ubn']->id,
                'is_active' => true,
            ]
        );

        User::updateOrCreate(
            ['email' => 'editor@kkn.local'],
            [
                'name' => 'Editor KKN',
                'password' => Hash::make('EditorKKN2026!'),
                'role' => User::ROLE_EDITOR,
                'campus_id' => $campuses['ubn']->id,
                'is_active' => true,
            ]
        );

        $village = Village::firstOrCreate(
            ['village_name' => 'Desa Sukamaju', 'district' => 'Cikalong'],
            [
                'regency' => 'Kabupaten Bandung Barat',
                'province' => 'Jawa Barat',
                'description' => 'Desa percontohan pemberdayaan masyarakat dan literasi digital.',
            ]
        );

        $group = KknGroup::firstOrCreate(
            ['group_name' => 'Kelompok KKN 01 Sukamaju (UBN)', 'academic_year' => '2025/2026'],
            [
                'period' => 'Gelombang I',
                'village_id' => $village->id,
                'campus_id' => $campuses['ubn']->id,
                'description' => 'Fokus pada digitalisasi UMKM dan edukasi sanitasi lingkungan.',
                'leader_name' => 'Ahmad Fauzan',
                'status' => 'active',
            ]
        );

        KknGroup::firstOrCreate(
            ['group_name' => 'Kelompok KKN 01 UNU Jogja', 'academic_year' => '2025/2026'],
            [
                'period' => 'Gelombang I',
                'village_id' => $village->id,
                'campus_id' => $campuses['unu-jogja']->id,
                'description' => 'Pendampingan pendidikan dan literasi digital desa.',
                'leader_name' => 'Muhammad Ilham',
                'status' => 'active',
            ]
        );

        KknGroup::firstOrCreate(
            ['group_name' => 'Kelompok KKN-PPM UGM 01', 'academic_year' => '2025/2026'],
            [
                'period' => 'Gelombang I',
                'village_id' => $village->id,
                'campus_id' => $campuses['ugm']->id,
                'description' => 'Pengembangan ketahanan pangan dan teknologi tepat guna.',
                'leader_name' => 'Nadia Kusuma',
                'status' => 'active',
            ]
        );

        KknGroup::firstOrCreate(
            ['group_name' => 'Kelompok KKN UNPATTI 01', 'academic_year' => '2025/2026'],
            [
                'period' => 'Gelombang I',
                'village_id' => $village->id,
                'campus_id' => $campuses['umpati']->id,
                'description' => 'Pemberdayaan masyarakat pesisir dan kesehatan lingkungan.',
                'leader_name' => 'Reza Pattinama',
                'status' => 'active',
            ]
        );

        User::updateOrCreate(
            ['email' => 'dosen.ubn@kkn.local'],
            [
                'name' => 'Dr. Hendra Wijaya (Dosen UBN)',
                'password' => Hash::make('DosenUBN2026!'),
                'role' => User::ROLE_LECTURER,
                'campus_id' => $campuses['ubn']->id,
                'is_active' => true,
            ]
        );

        User::updateOrCreate(
            ['email' => 'mahasiswa.ubn@kkn.local'],
            [
                'name' => 'Rizky Pratama (Mahasiswa UBN)',
                'password' => Hash::make('MahasiswaUBN2026!'),
                'role' => User::ROLE_STUDENT,
                'campus_id' => $campuses['ubn']->id,
                'group_id' => $group->id,
                'is_active' => true,
            ]
        );

        $categories = [
            ['name' => 'Teknologi & Digitalisasi', 'slug' => 'teknologi-digitalisasi', 'description' => 'Program literasi digital dan sistem informasi desa.'],
            ['name' => 'Pendidikan', 'slug' => 'pendidikan', 'description' => 'Kegiatan bimbingan belajar dan penguatan sekolah desa.'],
            ['name' => 'Kesehatan & Lingkungan', 'slug' => 'kesehatan-lingkungan', 'description' => 'Sanitasi, posyandu, dan pengelolaan sampah.'],
            ['name' => 'Ekonomi & UMKM', 'slug' => 'ekonomi-umkm', 'description' => 'Pendampingan produk lokal dan pemasaran.'],
        ];

        foreach ($categories as $category) {
            Category::firstOrCreate(['slug' => $category['slug']], $category);
        }
    }
}
