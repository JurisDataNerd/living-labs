<?php

namespace Tests\Feature;

use App\Models\KknGroup;
use App\Models\Presentation;
use App\Models\Program;
use App\Models\Report;
use App\Models\Village;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PublicWebsiteTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_visitors_can_access_published_reports_only(): void
    {
        $village = Village::create([
            'village_name' => 'Desa Sejahtera',
            'district' => 'Cibadak',
            'regency' => 'Sukabumi',
            'province' => 'Jawa Barat',
        ]);
        $group = KknGroup::create([
            'group_name' => 'Kelompok 10',
            'academic_year' => '2025/2026',
            'period' => 'Gelombang I',
            'village_id' => $village->id,
            'leader_name' => 'Rina',
        ]);

        Report::create([
            'group_id' => $group->id,
            'title' => 'Laporan Publikasi Resmi',
            'slug' => 'laporan-publikasi-resmi',
            'abstract' => 'Abstrak resmi.',
            'publication_status' => Report::STATUS_PUBLISHED,
            'published_at' => now(),
        ]);

        Report::create([
            'group_id' => $group->id,
            'title' => 'Laporan Rahasia Draft',
            'slug' => 'laporan-rahasia-draft',
            'abstract' => 'Belum dipublikasikan.',
            'publication_status' => Report::STATUS_DRAFT,
        ]);

        $list = $this->getJson('/api/public/reports')->assertOk();
        $this->assertCount(1, $list->json('data'));
        $this->assertEquals('laporan-publikasi-resmi', $list->json('data.0.slug'));

        $this->getJson('/api/public/reports/laporan-publikasi-resmi')->assertOk();
        $this->getJson('/api/public/reports/laporan-rahasia-draft')->assertNotFound();
    }

    public function test_public_search_excludes_draft_reports_and_finds_programs(): void
    {
        $village = Village::create([
            'village_name' => 'Desa Harmoni',
            'district' => 'Lembang',
            'regency' => 'Bandung Barat',
            'province' => 'Jawa Barat',
        ]);
        $group = KknGroup::create([
            'group_name' => 'Kelompok 12',
            'academic_year' => '2025/2026',
            'period' => 'Gelombang II',
            'village_id' => $village->id,
            'leader_name' => 'Andi',
        ]);

        Report::create([
            'group_id' => $group->id,
            'title' => 'Literasi Digital Draft',
            'slug' => 'literasi-digital-draft',
            'publication_status' => Report::STATUS_DRAFT,
        ]);

        Program::create([
            'group_id' => $group->id,
            'title' => 'Pelatihan Literasi Digital UMKM',
            'description' => 'Pelatihan pemasaran online.',
        ]);

        $res = $this->getJson('/api/public/search?q=Literasi')->assertOk();
        $this->assertCount(0, $res->json('reports'));
        $this->assertCount(1, $res->json('programs'));
    }

    public function test_public_visitor_can_only_view_published_presentation_detail(): void
    {
        $village = Village::create([
            'village_name' => 'Desa Slide',
            'district' => 'Kec S',
            'regency' => 'Kab S',
            'province' => 'Jawa Barat',
        ]);
        $group = KknGroup::create([
            'group_name' => 'Kelompok 15',
            'academic_year' => '2025/2026',
            'period' => 'Gelombang I',
            'village_id' => $village->id,
            'leader_name' => 'Fajar',
        ]);

        $draft = Presentation::create([
            'group_id' => $group->id,
            'title' => 'Draft Deck',
            'status' => Presentation::STATUS_DRAFT,
        ]);
        $published = Presentation::create([
            'group_id' => $group->id,
            'title' => 'Published Deck',
            'status' => Presentation::STATUS_PUBLISHED,
        ]);

        $this->getJson("/api/public/presentations/{$draft->id}")->assertNotFound();
        $this->getJson("/api/public/presentations/{$published->id}")
            ->assertOk()
            ->assertJsonPath('data.title', 'Published Deck');
    }
}
