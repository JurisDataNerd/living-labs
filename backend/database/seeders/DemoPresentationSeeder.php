<?php

namespace Database\Seeders;

use App\Models\Campus;
use App\Models\Category;
use App\Models\KknGroup;
use App\Models\Media;
use App\Models\Presentation;
use App\Models\Program;
use App\Models\Report;
use App\Models\StudentTask;
use App\Models\User;
use App\Models\Village;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class DemoPresentationSeeder extends Seeder
{
    public function run(): void
    {
        $this->call(DatabaseSeeder::class);

        $unu = Campus::where('code', 'unu-jogja')->firstOrFail();
        $ubn = Campus::where('code', 'ubn')->firstOrFail();
        $ugm = Campus::where('code', 'ugm')->firstOrFail();
        $umpati = Campus::where('code', 'umpati')->firstOrFail();

        $villages = [
            'ubn' => Village::firstOrCreate(
                ['village_name' => 'Desa Sukamaju', 'district' => 'Cikalong'],
                [
                    'regency' => 'Kabupaten Bandung Barat',
                    'province' => 'Jawa Barat',
                    'description' => 'Desa percontohan pemberdayaan UMKM dan literasi digital masyarakat.',
                ]
            ),
            'unu' => Village::firstOrCreate(
                ['village_name' => 'Desa Girikerto', 'district' => 'Turi'],
                [
                    'regency' => 'Kabupaten Sleman',
                    'province' => 'DI Yogyakarta',
                    'description' => 'Wilayah Living Lab agrowisata salak, ketahanan pangan, dan digitalisasi desa.',
                ]
            ),
            'ugm' => Village::firstOrCreate(
                ['village_name' => 'Desa Sriharjo', 'district' => 'Imogiri'],
                [
                    'regency' => 'Kabupaten Bantul',
                    'province' => 'DI Yogyakarta',
                    'description' => 'Desa wisata budaya, konservasi sungai, dan teknologi tepat guna pertanian.',
                ]
            ),
            'umpati' => Village::firstOrCreate(
                ['village_name' => 'Negeri Hitu Lama', 'district' => 'Leihitu'],
                [
                    'regency' => 'Kabupaten Maluku Tengah',
                    'province' => 'Maluku',
                    'description' => 'Kawasan pesisir Living Lab pengolahan hasil laut dan ekowisata bahari.',
                ]
            ),
        ];

        $groups = [
            'unu' => KknGroup::firstOrCreate(
                ['group_name' => 'Living Lab 01 Girikerto (UNU Jogja)', 'academic_year' => '2025/2026'],
                [
                    'period' => 'Gelombang I',
                    'village_id' => $villages['unu']->id,
                    'campus_id' => $unu->id,
                    'description' => 'Pengembangan sistem informasi desa wisata, digitalisasi UMKM salak pondoh, dan edukasi sanitasi.',
                    'leader_name' => 'Khoirul Anam',
                    'status' => 'active',
                ]
            ),
            'ubn' => KknGroup::firstOrCreate(
                ['group_name' => 'Kelompok KKN 01 Sukamaju (UBN)', 'academic_year' => '2025/2026'],
                [
                    'period' => 'Gelombang I',
                    'village_id' => $villages['ubn']->id,
                    'campus_id' => $ubn->id,
                    'description' => 'Fokus pada digitalisasi UMKM dan edukasi sanitasi lingkungan.',
                    'leader_name' => 'Ahmad Fauzan',
                    'status' => 'active',
                ]
            ),
            'ugm' => KknGroup::firstOrCreate(
                ['group_name' => 'Kelompok KKN-PPM UGM 01', 'academic_year' => '2025/2026'],
                [
                    'period' => 'Gelombang I',
                    'village_id' => $villages['ugm']->id,
                    'campus_id' => $ugm->id,
                    'description' => 'Pengembangan ketahanan pangan dan teknologi tepat guna irigasi.',
                    'leader_name' => 'Nadia Kusuma',
                    'status' => 'active',
                ]
            ),
            'umpati' => KknGroup::firstOrCreate(
                ['group_name' => 'Kelompok KKN Umpati 01', 'academic_year' => '2025/2026'],
                [
                    'period' => 'Gelombang I',
                    'village_id' => $villages['umpati']->id,
                    'campus_id' => $umpati->id,
                    'description' => 'Pemberdayaan masyarakat pesisir, rantai dingin ikan, dan kesehatan lingkungan.',
                    'leader_name' => 'Reza Pattinama',
                    'status' => 'active',
                ]
            ),
        ];

        $catTech = Category::firstOrCreate(
            ['slug' => 'teknologi-digitalisasi'],
            ['name' => 'Teknologi & Digitalisasi', 'description' => 'Program literasi digital dan sistem informasi desa.']
        );
        $catHealth = Category::firstOrCreate(
            ['slug' => 'kesehatan-sanitasi'],
            ['name' => 'Kesehatan & Sanitasi', 'description' => 'Edukasi PHBS, posyandu, dan pengelolaan sampah.']
        );
        $catEdu = Category::firstOrCreate(
            ['slug' => 'pendidikan-literasi'],
            ['name' => 'Pendidikan & Literasi', 'description' => 'Bimbingan belajar, taman baca, dan pelatihan remaja.']
        );
        $catEcon = Category::firstOrCreate(
            ['slug' => 'ekonomi-kreatif-umkm'],
            ['name' => 'Ekonomi Kreatif & UMKM', 'description' => 'Pengembangan produk lokal dan pemasaran digital.']
        );

        $programsSpec = [
            'unu_1' => [
                'group' => $groups['unu'],
                'title' => 'Digitalisasi Katalog Agrowisata & UMKM Salak Girikerto',
                'description' => 'Pembangunan katalog digital produk olahan salak pondoh serta integrasi QRIS dan peta wisata berbasis web untuk 24 pelaku UMKM desa.',
                'objectives' => 'Meningkatkan jangkauan pemasaran produk olahan salak lokal dan memudahkan wisatawan menemukan titik agrowisata.',
                'implementation_date' => '2026-08-14',
                'results' => '24 UMKM terdata dalam katalog online, 18 pelaku usaha aktif menggunakan QRIS, dan peningkatan kunjungan wisata sebesar 32%.',
                'impact' => 'Pendapatan rata-rata perajin olahan salak meningkat dan tata kelola promosi desa menjadi lebih terstruktur.',
            ],
            'unu_2' => [
                'group' => $groups['unu'],
                'title' => 'Pojok Literasi Digital & Pelatihan Konten Pemuda Desa',
                'description' => 'Pendampingan karang taruna dan siswa SMP dalam pembuatan konten dokumentasi desa, keamanan digital, serta manajemen arsip kegiatan.',
                'objectives' => 'Membangun kemandirian generasi muda desa dalam mengelola media informasi dan publikasi kegiatan masyarakat.',
                'implementation_date' => '2026-08-22',
                'results' => '35 peserta aktif mengikuti 4 sesi pelatihan intensif serta terbentuknya tim media desa beranggotakan 8 pemuda.',
                'impact' => 'Informasi kegiatan desa kini rutin terdokumentasi dan dipublikasikan secara mandiri.',
            ],
            'ubn_1' => [
                'group' => $groups['ubn'],
                'title' => 'Edukasi Bank Sampah Terpadu & Pengolahan Kompos Rumah Tangga',
                'description' => 'Sosialisasi pemilahan sampah organik-anorganik di 4 RW serta pembuatan 30 unit komposter skala rumah tangga.',
                'objectives' => 'Mengurangi volume sampah rumah tangga yang dibuang ke TPS dan menghasilkan pupuk organik untuk kebun warga.',
                'implementation_date' => '2026-08-18',
                'results' => 'Terbentuk 2 unit bank sampah aktif dengan 110 nasabah warga dan produksi kompos perdana 240 kg.',
                'impact' => 'Lingkungan pemukiman lebih bersih serta warga memperoleh nilai ekonomi dari tabungan sampah anorganik.',
            ],
            'ugm_1' => [
                'group' => $groups['ugm'],
                'title' => 'Sistem Irigasi Tetes Otomatis Berbasis Sensor Kelembaban Tanah',
                'description' => 'Pemasangan purwarupa irigasi tetes hemat air pada lahan hortikultura kelompok tani Desa Sriharjo.',
                'objectives' => 'Mengoptimalkan penggunaan air saat musim kemarau dan menjaga stabilitas kelembaban tanaman cabai serta sayuran.',
                'implementation_date' => '2026-08-25',
                'results' => '3 demplot pertanian terpasang sensor kelembaban dengan efisiensi pemakaian air hingga 45%.',
                'impact' => 'Kelompok tani dapat memangkas waktu penyiraman harian dan menjaga produktivitas panen.',
            ],
            'umpati_1' => [
                'group' => $groups['umpati'],
                'title' => 'Pelatihan Higiene Pengolahan Ikan Asar & Kemasan Vakum',
                'description' => 'Pendampingan kelompok nelayan dan ibu pesisir Negeri Hitu Lama dalam standar sanitasi pengolahan ikan asar dan pengemasan vakum tahan lama.',
                'objectives' => 'Memperpanjang masa simpan produk olahan laut agar layak dipasarkan ke luar daerah.',
                'implementation_date' => '2026-08-29',
                'results' => '15 unit usaha mikro perikanan mengadopsi kemasan vakum berlabel P-IRT dan masa simpan meningkat dari 2 hari menjadi 14 hari.',
                'impact' => 'Nilai jual produk ikan asar meningkat 40% dan membuka akses pasar oleh-oleh regional.',
            ],
        ];

        $programs = [];
        foreach ($programsSpec as $key => $spec) {
            $programs[$key] = Program::firstOrCreate(
                ['group_id' => $spec['group']->id, 'title' => $spec['title']],
                [
                    'description' => $spec['description'],
                    'objectives' => $spec['objectives'],
                    'implementation_date' => $spec['implementation_date'],
                    'results' => $spec['results'],
                    'impact' => $spec['impact'],
                ]
            );
        }

        $photosSpec = [
            [
                'key' => 'unu_umkm',
                'group' => $groups['unu'],
                'program' => $programs['unu_1'],
                'title' => 'Pendampingan Digitalisasi UMKM Salak Girikerto',
                'description' => 'Sesi foto produk dan input katalog digital bersama pelaku UMKM olahan salak.',
                'palette' => [[29, 78, 216], [15, 118, 110]],
                'tag' => 'UNU JOGJA • LIVING LAB',
            ],
            [
                'key' => 'unu_literasi',
                'group' => $groups['unu'],
                'program' => $programs['unu_2'],
                'title' => 'Workshop Konten Kreatif Pemuda Desa Girikerto',
                'description' => 'Pelatihan dokumentasi visual dan pengelolaan media informasi bersama karang taruna.',
                'palette' => [[30, 64, 175], [124, 58, 237]],
                'tag' => 'UNU JOGJA • LITERASI',
            ],
            [
                'key' => 'unu_diskusi',
                'group' => $groups['unu'],
                'program' => $programs['unu_1'],
                'title' => 'Musyawarah Evaluasi Program Bersama Perangkat Desa',
                'description' => 'Pemaparan capaian program kerja Living Lab kepada kepala desa dan tokoh masyarakat.',
                'palette' => [[15, 23, 42], [29, 78, 216]],
                'tag' => 'UNU JOGJA • EVALUASI',
            ],
            [
                'key' => 'ubn_sampah',
                'group' => $groups['ubn'],
                'program' => $programs['ubn_1'],
                'title' => 'Sosialisasi Bank Sampah & Komposter Desa Sukamaju',
                'description' => 'Praktik pemilahan sampah organik dan perakitan komposter rumah tangga bersama warga.',
                'palette' => [[5, 150, 105], [13, 148, 136]],
                'tag' => 'UBN • LABSOS',
            ],
            [
                'key' => 'ubn_kompos',
                'group' => $groups['ubn'],
                'program' => $programs['ubn_1'],
                'title' => 'Panen Kompos Perdana Kelompok Warga RW 02',
                'description' => 'Hasil pengolahan limbah organik menjadi pupuk siap pakai untuk kebun gizi.',
                'palette' => [[21, 128, 61], [101, 163, 13]],
                'tag' => 'UBN • LINGKUNGAN',
            ],
            [
                'key' => 'ugm_irigasi',
                'group' => $groups['ugm'],
                'program' => $programs['ugm_1'],
                'title' => 'Instalasi Irigasi Tetes Sensor Kelembaban Sriharjo',
                'description' => 'Pemasangan pipa tetes dan modul mikrokontroler di lahan demplot hortikultura.',
                'palette' => [[180, 83, 9], [217, 119, 6]],
                'tag' => 'UGM • TEKNOLOGI',
            ],
            [
                'key' => 'umpati_ikan',
                'group' => $groups['umpati'],
                'program' => $programs['umpati_1'],
                'title' => 'Pelatihan Kemasan Vakum Ikan Asar Hitu Lama',
                'description' => 'Pendampingan pengemasan higienis dan pelabelan produk perikanan pesisir.',
                'palette' => [[8, 145, 178], [2, 132, 199]],
                'tag' => 'UMPATI • PESISIR',
            ],
        ];

        $mediaByKey = [];
        foreach ($photosSpec as $index => $spec) {
            $filePath = "media/demo-{$spec['key']}.jpg";
            $thumbPath = "media/thumbs/demo-{$spec['key']}.jpg";

            $this->generateMockJpeg(
                $filePath,
                1200,
                800,
                $spec['palette'][0],
                $spec['palette'][1],
                $spec['tag'],
                $spec['title'],
                $spec['description']
            );
            $this->generateMockJpeg(
                $thumbPath,
                480,
                320,
                $spec['palette'][0],
                $spec['palette'][1],
                $spec['tag'],
                $spec['title'],
                ''
            );

            $size = Storage::disk('local')->size($filePath);

            $mediaByKey[$spec['key']] = Media::updateOrCreate(
                ['file_path' => $filePath],
                [
                    'group_id' => $spec['group']->id,
                    'program_id' => $spec['program']->id,
                    'thumbnail_path' => $thumbPath,
                    'file_type' => Media::TYPE_IMAGE,
                    'mime_type' => 'image/jpeg',
                    'file_size' => $size,
                    'title' => $spec['title'],
                    'description' => $spec['description'],
                    'taken_at' => now()->subDays(12 - $index),
                    'metadata' => ['source' => 'demo_presentation_seeder'],
                ]
            );
        }

        $videosSpec = [
            [
                'group' => $groups['unu'],
                'program' => $programs['unu_1'],
                'title' => 'Video Profil Living Lab UNU Jogja — Desa Girikerto',
                'description' => 'Dokumentasi perjalanan 30 hari program digitalisasi agrowisata salak dan pojok literasi pemuda.',
                'url' => 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
            ],
            [
                'group' => $groups['ubn'],
                'program' => $programs['ubn_1'],
                'title' => 'Tutorial Pembuatan Komposter & Bank Sampah Sukamaju',
                'description' => 'Panduan praktis pemilahan sampah rumah tangga bersama kader lingkungan Desa Sukamaju.',
                'url' => 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
            ],
            [
                'group' => $groups['ugm'],
                'program' => $programs['ugm_1'],
                'title' => 'Uji Coba Sistem Irigasi Tetes Otomatis Lahan Cabai',
                'description' => 'Demonstrasi efisiensi penyiraman otomatis berbasis sensor kelembaban tanah di Desa Sriharjo.',
                'url' => 'https://www.youtube.com/watch?v=YE7VzlLtp-4',
            ],
            [
                'group' => $groups['umpati'],
                'program' => $programs['umpati_1'],
                'title' => 'Pemberdayaan UMKM Pesisir Negeri Hitu Lama',
                'description' => 'Testimoni pelaku usaha ikan asar setelah penerapan standar higiene dan kemasan vakum.',
                'url' => 'https://www.youtube.com/watch?v=LXb3EKWsInQ',
            ],
        ];

        foreach ($videosSpec as $index => $v) {
            Media::updateOrCreate(
                ['group_id' => $v['group']->id, 'title' => $v['title']],
                [
                    'program_id' => $v['program']->id,
                    'file_path' => $v['url'],
                    'thumbnail_path' => null,
                    'file_type' => Media::TYPE_VIDEO_URL,
                    'mime_type' => 'text/url',
                    'file_size' => 0,
                    'description' => $v['description'],
                    'taken_at' => now()->subDays(5 - $index),
                    'metadata' => ['source' => 'demo_presentation_seeder'],
                ]
            );
        }

        $reportsSpec = [
            [
                'key' => 'unu_report',
                'group' => $groups['unu'],
                'categories' => [$catTech->id, $catEcon->id],
                'title' => 'Laporan Akhir Living Lab Digitalisasi Agrowisata & UMKM Salak Girikerto',
                'slug' => 'laporan-living-lab-digitalisasi-agrowisata-girikerto',
                'abstract' => 'Laporan komprehensif implementasi katalog digital agrowisata, integrasi pembayaran QRIS, dan pelatihan literasi digital pemuda di Desa Girikerto.',
                'status' => Report::STATUS_PUBLISHED,
                'content' => "Latar Belakang: Desa Girikerto memiliki potensi besar pada komoditas salak pondoh namun pemasaran masih bergantung pada penjualan konvensional.\nPermasalahan: Minimnya katalog produk terpadu, belum tersedianya pembayaran non-tunai, dan kurangnya dokumentasi digital.\nTujuan: Membangun ekosistem pemasaran digital untuk 24 UMKM lokal dan melatih tim media pemuda desa.\nHasil: 24 UMKM terintegrasi dalam katalog web, 18 UMKM aktif menggunakan QRIS, dan peningkatan kunjungan wisata sebesar 32%.\nKesimpulan: Transformasi digital berbasis komunitas mampu meningkatkan daya saing ekonomi desa secara berkelanjutan.",
            ],
            [
                'key' => 'ubn_report',
                'group' => $groups['ubn'],
                'categories' => [$catHealth->id, $catEdu->id],
                'title' => 'Laporan Labsos Pengelolaan Bank Sampah Terpadu Desa Sukamaju',
                'slug' => 'laporan-labsos-bank-sampah-terpadu-sukamaju',
                'abstract' => 'Dokumentasi pelaksanaan program bank sampah terpadu, pembuatan 30 unit komposter, dan edukasi PHBS di Desa Sukamaju.',
                'status' => Report::STATUS_PUBLISHED,
                'content' => "Latar Belakang: Tingginya timbulan sampah rumah tangga di Desa Sukamaju memerlukan sistem pemilahan dari sumber.\nPermasalahan: Sampah organik dan anorganik masih tercampur dan membebani TPS desa.\nTujuan: Membentuk bank sampah RW serta memproduksi kompos rumah tangga.\nHasil: 2 unit bank sampah aktif dengan 110 nasabah dan 240 kg kompos organik perdana.\nKesimpulan: Edukasi berkelanjutan dan insentif ekonomi bank sampah efektif mengubah perilaku warga.",
            ],
            [
                'key' => 'ugm_report',
                'group' => $groups['ugm'],
                'categories' => [$catTech->id],
                'title' => 'Laporan Implementasi Irigasi Tetes Otomatis Kelompok Tani Sriharjo',
                'slug' => 'laporan-irigasi-tetes-otomatis-sriharjo',
                'abstract' => 'Kajian teknis dan hasil uji coba sistem irigasi tetes berbasis sensor kelembaban tanah pada lahan hortikultura Desa Sriharjo.',
                'status' => Report::STATUS_PUBLISHED,
                'content' => "Latar Belakang: Keterbatasan pasokan air saat kemarau menghambat produktivitas tanaman hortikultura.\nPermasalahan: Penyiraman manual memakan waktu dan boros air.\nTujuan: Mengimplementasikan sistem irigasi tetes otomatis hemat air di 3 demplot pertanian.\nHasil: Efisiensi air mencapai 45% dengan kestabilan kelembaban tanah terjaga.\nKesimpulan: Teknologi tepat guna sederhana sangat aplikatif bagi kelompok tani lokal.",
            ],
            [
                'key' => 'umpati_report',
                'group' => $groups['umpati'],
                'categories' => [$catEcon->id, $catHealth->id],
                'title' => 'Laporan Pemberdayaan Ekonomi Pesisir & Kemasan Vakum Ikan Asar Hitu Lama',
                'slug' => 'laporan-pemberdayaan-pesisir-ikan-asar-hitu-lama',
                'abstract' => 'Hasil pendampingan higiene pengolahan ikan asar, pengemasan vakum, dan perluasan pasar UMKM pesisir Negeri Hitu Lama.',
                'status' => Report::STATUS_PUBLISHED,
                'content' => "Latar Belakang: Produk ikan asar tradisional cepat mengalami penurunan mutu karena kemasan terbuka.\nPermasalahan: Masa simpan hanya 2 hari sehingga sulit dikirim ke luar pulau.\nTujuan: Menerapkan standar sanitasi pengolahan dan teknologi kemasan vakum.\nHasil: 15 UMKM mengadopsi kemasan vakum berlabel P-IRT dengan masa simpan hingga 14 hari.\nKesimpulan: Peningkatan mutu kemasan berdampak langsung pada kenaikan nilai jual sebesar 40%.",
            ],
        ];

        $reports = [];
        foreach ($reportsSpec as $spec) {
            $pdfRelative = "reports/demo-{$spec['key']}.pdf";
            $this->generateMinimalPdf($pdfRelative, $spec['title'], $spec['content']);

            $report = Report::updateOrCreate(
                ['slug' => $spec['slug']],
                [
                    'group_id' => $spec['group']->id,
                    'title' => $spec['title'],
                    'abstract' => $spec['abstract'],
                    'report_file' => $pdfRelative,
                    'report_mime_type' => 'application/pdf',
                    'content' => $spec['content'],
                    'publication_status' => $spec['status'],
                    'published_at' => now()->subDays(3),
                    'processing_status' => Report::PROC_COMPLETED,
                    'extracted_text' => $spec['content'],
                    'extracted_metadata' => [
                        'pages' => 1,
                        'word_count' => str_word_count($spec['content']),
                        'source' => 'demo_presentation_seeder',
                    ],
                ]
            );
            $report->categories()->sync($spec['categories']);
            $reports[$spec['key']] = $report;
        }

        $presentationsSpec = [
            [
                'group' => $groups['unu'],
                'report' => $reports['unu_report'],
                'title' => 'Diseminasi Living Lab UNU Jogja — Desa Girikerto',
                'data' => [
                    'title' => 'Diseminasi Living Lab UNU Jogja — Desa Girikerto',
                    'summary' => 'Transformasi digital agrowisata salak pondoh dan penguatan literasi media pemuda desa.',
                    'slides' => [
                        [
                            'type' => 'cover',
                            'title' => 'Living Lab UNU Jogja — Desa Girikerto',
                            'subtitle' => 'Digitalisasi Agrowisata Salak & Pemberdayaan Pemuda Desa',
                            'content' => ['Kecamatan Turi, Kabupaten Sleman • Periode 2025/2026'],
                            'media_ids' => [],
                        ],
                        [
                            'type' => 'background',
                            'title' => 'Latar Belakang & Potensi Desa',
                            'content' => [
                                'Desa Girikerto merupakan sentra penghasil salak pondoh unggulan di Kabupaten Sleman.',
                                'Sebagian besar pelaku UMKM olahan salak masih mengandalkan pemasaran konvensional.',
                                'Diperlukan integrasi katalog digital dan pembayaran non-tunai untuk menjangkau wisatawan.',
                            ],
                            'media_ids' => [$mediaByKey['unu_umkm']->id],
                        ],
                        [
                            'type' => 'objectives',
                            'title' => 'Tujuan Program Living Lab',
                            'content' => [
                                'Membangun katalog digital terpadu bagi pelaku UMKM olahan salak.',
                                'Memfasilitasi adopsi transaksi non-tunai berbasis QRIS.',
                                'Membentuk tim media pemuda desa yang mandiri dalam publikasi kegiatan.',
                            ],
                            'media_ids' => [],
                        ],
                        [
                            'type' => 'activity',
                            'title' => 'Pelaksanaan & Dokumentasi Lapangan',
                            'content' => [
                                'Pendataan dan pemotretan produk untuk 24 UMKM olahan salak.',
                                'Pelatihan pembuatan konten promosi bersama 35 peserta karang taruna.',
                                'Musyawarah evaluasi berkala bersama pemerintah Desa Girikerto.',
                            ],
                            'media_ids' => [$mediaByKey['unu_literasi']->id, $mediaByKey['unu_diskusi']->id],
                        ],
                        [
                            'type' => 'results',
                            'title' => 'Capaian & Dampak Terukur',
                            'content' => [
                                '24 UMKM aktif terdaftar dalam katalog agrowisata digital.',
                                '18 pelaku usaha telah mengimplementasikan transaksi QRIS.',
                                'Kunjungan wisata edukasi meningkat sebesar 32% selama periode pendampingan.',
                            ],
                            'media_ids' => [],
                        ],
                        [
                            'type' => 'conclusion',
                            'title' => 'Kesimpulan & Keberlanjutan',
                            'content' => [
                                'Sinergi kampus, UMKM, dan pemuda desa mempercepat adopsi teknologi lokal.',
                                'Pengelolaan katalog dan media desa resmi diserahterimakan kepada Tim Media Desa Girikerto.',
                            ],
                            'media_ids' => [],
                        ],
                    ],
                ],
            ],
            [
                'group' => $groups['ubn'],
                'report' => $reports['ubn_report'],
                'title' => 'Diseminasi Labsos UBN — Bank Sampah Desa Sukamaju',
                'data' => [
                    'title' => 'Diseminasi Labsos UBN — Bank Sampah Desa Sukamaju',
                    'summary' => 'Model pengelolaan sampah rumah tangga berbasis komunitas di Desa Sukamaju.',
                    'slides' => [
                        [
                            'type' => 'cover',
                            'title' => 'Labsos UBN — Desa Sukamaju',
                            'subtitle' => 'Pengelolaan Bank Sampah Terpadu & Kompos Rumah Tangga',
                            'content' => ['Kecamatan Cikalong, Kabupaten Bandung Barat'],
                            'media_ids' => [],
                        ],
                        [
                            'type' => 'activity',
                            'title' => 'Implementasi Bank Sampah & Komposter',
                            'content' => [
                                'Sosialisasi pemilahan sampah di 4 RW bersama kader lingkungan.',
                                'Perakitan 30 unit komposter skala rumah tangga.',
                                'Pembentukan 2 unit bank sampah dengan 110 nasabah aktif.',
                            ],
                            'media_ids' => [$mediaByKey['ubn_sampah']->id, $mediaByKey['ubn_kompos']->id],
                        ],
                        [
                            'type' => 'results',
                            'title' => 'Hasil & Manfaat Masyarakat',
                            'content' => [
                                'Produksi kompos organik perdana mencapai 240 kg.',
                                'Pengurangan timbulan sampah ke TPS secara signifikan.',
                                'Warga memperoleh manfaat ekonomi dari tabungan sampah anorganik.',
                            ],
                            'media_ids' => [],
                        ],
                    ],
                ],
            ],
        ];

        foreach ($presentationsSpec as $spec) {
            Presentation::updateOrCreate(
                ['group_id' => $spec['group']->id, 'title' => $spec['title']],
                [
                    'report_id' => $spec['report']->id,
                    'presentation_data' => $spec['data'],
                    'status' => Presentation::STATUS_PUBLISHED,
                ]
            );
        }

        // Seed realistic Student Tasks & Lecturer Mandates for UNU Jogja & UBN
        $unuLecturer = User::where('email', 'dosen.unu@kkn.local')->first();
        $unuStudent = User::where('email', 'khoirul.anam@unu.kkn.local')->first();

        if ($unuLecturer && $unuStudent) {
            $sampleReportPath = 'student_submissions/demo-laporan-unu.pdf';
            $samplePhotoPath = 'student_submissions/demo-foto-unu.jpg';
            $samplePptPath = 'student_submissions/demo-presentasi-unu.pptx';

            $this->generateMinimalPdf($sampleReportPath, 'Laporan Mahasiswa UNU Jogja', 'Bukti laporan kegiatan mahasiswa Living Lab Desa Girikerto.');
            $this->generateMockJpeg($samplePhotoPath, 1000, 700, [29, 78, 216], [15, 118, 110], 'BUKTI FOTO', 'Dokumentasi Kegiatan Lapangan UNU Jogja', 'Desa Girikerto, Sleman');
            if (!Storage::disk('local')->exists($samplePptPath)) {
                Storage::disk('local')->put($samplePptPath, "PK\x03\x04Demo PPTX Placeholder for Presentation Check");
            }

            StudentTask::updateOrCreate(
                ['user_id' => $unuStudent->id, 'title' => 'Mandat: Finalisasi Dokumen & Bukti Diseminasi Girikerto'],
                [
                    'assigned_by' => $unuLecturer->id,
                    'campus_id' => $unu->id,
                    'group_id' => $groups['unu']->id,
                    'program_id' => $programs['unu_1']->id,
                    'is_mandate' => true,
                    'plan_notes' => 'Unggah laporan akhir (PDF), foto dokumentasi lapangan, dan file presentasi PPTX untuk diverifikasi dosen pembimbing.',
                    'status' => StudentTask::STATUS_COMPLETED,
                    'due_date' => now()->addDays(2)->toDateString(),
                    'completed_at' => now()->subHours(2),
                    'submission_report_path' => $sampleReportPath,
                    'submission_photo_path' => $samplePhotoPath,
                    'submission_ppt_path' => $samplePptPath,
                    'submitted_at' => now()->subHours(2),
                    'verification_status' => StudentTask::VERIFY_PENDING,
                ]
            );

            StudentTask::updateOrCreate(
                ['user_id' => $unuStudent->id, 'title' => 'Mandat: Survei Awal & Pemetaan 24 UMKM Salak'],
                [
                    'assigned_by' => $unuLecturer->id,
                    'campus_id' => $unu->id,
                    'group_id' => $groups['unu']->id,
                    'program_id' => $programs['unu_1']->id,
                    'is_mandate' => true,
                    'plan_notes' => 'Lakukan pendataan titik lokasi dan profil produk UMKM olahan salak pondoh.',
                    'status' => StudentTask::STATUS_COMPLETED,
                    'due_date' => now()->subDays(5)->toDateString(),
                    'completed_at' => now()->subDays(6),
                    'submission_report_path' => $sampleReportPath,
                    'submission_photo_path' => $samplePhotoPath,
                    'submission_ppt_path' => $samplePptPath,
                    'submitted_at' => now()->subDays(6),
                    'verification_status' => StudentTask::VERIFY_VERIFIED,
                    'verified_by' => $unuLecturer->id,
                    'verified_at' => now()->subDays(5),
                    'verification_notes' => 'Data lengkap dan valid. Lanjutkan ke tahap katalog digital.',
                ]
            );

            StudentTask::updateOrCreate(
                ['user_id' => $unuStudent->id, 'title' => 'Mandat: Pelatihan Konten Karang Taruna Sesi 2'],
                [
                    'assigned_by' => $unuLecturer->id,
                    'campus_id' => $unu->id,
                    'group_id' => $groups['unu']->id,
                    'program_id' => $programs['unu_2']->id,
                    'is_mandate' => true,
                    'plan_notes' => 'Dokumentasikan daftar hadir, foto kegiatan, dan materi presentasi.',
                    'status' => StudentTask::STATUS_IN_PROGRESS,
                    'due_date' => now()->addDays(5)->toDateString(),
                    'verification_status' => StudentTask::VERIFY_PENDING,
                ]
            );

            StudentTask::updateOrCreate(
                ['user_id' => $unuStudent->id, 'title' => 'Plan Pribadi: Persiapan Slide Presentasi Sidang Akhir'],
                [
                    'assigned_by' => null,
                    'campus_id' => $unu->id,
                    'group_id' => $groups['unu']->id,
                    'program_id' => $programs['unu_1']->id,
                    'is_mandate' => false,
                    'plan_notes' => 'Merapikan poin capaian dan grafik kunjungan wisata di AI Studio.',
                    'status' => StudentTask::STATUS_PLANNED,
                    'due_date' => now()->addDays(7)->toDateString(),
                    'verification_status' => StudentTask::VERIFY_PENDING,
                ]
            );
        }
    }

    private function generateMockJpeg(
        string $relativePath,
        int $width,
        int $height,
        array $startRgb,
        array $endRgb,
        string $tag,
        string $title,
        string $subtitle
    ): void {
        $fullPath = Storage::disk('local')->path($relativePath);
        $dir = dirname($fullPath);
        if (!is_dir($dir)) {
            mkdir($dir, 0775, true);
        }

        $img = imagecreatetruecolor($width, $height);
        for ($y = 0; $y < $height; $y++) {
            $ratio = $y / max(1, $height - 1);
            $r = (int) round($startRgb[0] + ($endRgb[0] - $startRgb[0]) * $ratio);
            $g = (int) round($startRgb[1] + ($endRgb[1] - $startRgb[1]) * $ratio);
            $b = (int) round($startRgb[2] + ($endRgb[2] - $startRgb[2]) * $ratio);
            $lineColor = imagecolorallocate($img, $r, $g, $b);
            imageline($img, 0, $y, $width, $y, $lineColor);
        }

        $overlay = imagecolorallocatealpha($img, 255, 255, 255, 112);
        imagefilledellipse($img, (int) ($width * 0.85), (int) ($height * 0.2), (int) ($width * 0.42), (int) ($width * 0.42), $overlay);
        imagefilledellipse($img, (int) ($width * 0.15), (int) ($height * 0.85), (int) ($width * 0.35), (int) ($width * 0.35), $overlay);

        $white = imagecolorallocate($img, 255, 255, 255);
        $soft = imagecolorallocate($img, 226, 232, 240);

        imagestring($img, 5, 48, 44, Str::ascii($tag), $soft);

        $wrappedTitle = wordwrap(Str::ascii($title), (int) max(24, $width / 22), "\n", true);
        $lines = explode("\n", $wrappedTitle);
        $yPos = (int) ($height * 0.42);
        foreach (array_slice($lines, 0, 3) as $line) {
            imagestring($img, 5, 48, $yPos, $line, $white);
            $yPos += 26;
        }

        if ($subtitle !== '') {
            $wrappedSub = wordwrap(Str::ascii($subtitle), (int) max(32, $width / 16), "\n", true);
            $subLines = explode("\n", $wrappedSub);
            $yPos += 14;
            foreach (array_slice($subLines, 0, 2) as $line) {
                imagestring($img, 4, 48, $yPos, $line, $soft);
                $yPos += 20;
            }
        }

        imagejpeg($img, $fullPath, 88);
        imagedestroy($img);
    }

    private function generateMinimalPdf(string $relativePath, string $title, string $body): void
    {
        $fullPath = Storage::disk('local')->path($relativePath);
        $dir = dirname($fullPath);
        if (!is_dir($dir)) {
            mkdir($dir, 0775, true);
        }

        $cleanText = str_replace(['(', ')', '\\'], ['\\(', '\\)', '\\\\'], Str::ascii($title . ' - ' . Str::limit($body, 220)));
        $stream = "BT /F1 12 Tf 50 740 Td ({$cleanText}) Tj ET";
        $streamLen = strlen($stream);

        $pdf = "%PDF-1.4\n"
            . "1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n"
            . "2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n"
            . "3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj\n"
            . "4 0 obj << /Length {$streamLen} >> stream\n{$stream}\nendstream endobj\n"
            . "5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj\n"
            . "xref\n0 6\n0000000000 65535 f \n"
            . "trailer << /Size 6 /Root 1 0 R >>\nstartxref\n0\n%%EOF";

        file_put_contents($fullPath, $pdf);
    }
}
