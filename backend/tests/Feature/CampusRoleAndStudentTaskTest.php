<?php

namespace Tests\Feature;

use App\Models\Campus;
use App\Models\KknGroup;
use App\Models\Report;
use App\Models\StudentTask;
use App\Models\User;
use App\Models\Village;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class CampusRoleAndStudentTaskTest extends TestCase
{
    use RefreshDatabase;

    public function test_super_admin_can_create_campuses_and_campus_admins(): void
    {
        $superAdmin = User::factory()->create(['role' => User::ROLE_SUPER_ADMIN]);

        $campusRes = $this->actingAs($superAdmin, 'sanctum')
            ->postJson('/api/admin/campuses', [
                'name' => 'UNU Jogja',
                'description' => 'Universitas Nahdlatul Ulama Yogyakarta',
            ])
            ->assertCreated();

        $campusId = $campusRes->json('data.id');

        $this->actingAs($superAdmin, 'sanctum')
            ->postJson('/api/admin/users', [
                'name' => 'Admin UNU Jogja',
                'email' => 'admin.unu@kkn.local',
                'password' => 'password123',
                'role' => User::ROLE_ADMIN,
                'campus_id' => $campusId,
            ])
            ->assertCreated()
            ->assertJsonPath('data.role', User::ROLE_ADMIN)
            ->assertJsonPath('data.campus_id', $campusId);
    }

    public function test_campus_admin_can_grant_and_revoke_student_login_privilege(): void
    {
        $campusA = Campus::create(['name' => 'UGM', 'code' => 'ugm']);
        $campusB = Campus::create(['name' => 'UBN', 'code' => 'ubn']);

        $adminA = User::factory()->create([
            'role' => User::ROLE_ADMIN,
            'campus_id' => $campusA->id,
        ]);

        // Campus admin cannot manage campuses or create super_admin/admin
        $this->actingAs($adminA, 'sanctum')
            ->postJson('/api/admin/campuses', ['name' => 'Test'])
            ->assertForbidden();

        // Campus admin creates a student with login disabled initially
        $studentRes = $this->actingAs($adminA, 'sanctum')
            ->postJson('/api/admin/users', [
                'name' => 'Mahasiswa UGM',
                'email' => 'mhs.ugm@kkn.local',
                'password' => 'secret123',
                'is_active' => false,
            ])
            ->assertCreated()
            ->assertJsonPath('data.role', User::ROLE_STUDENT)
            ->assertJsonPath('data.campus_id', $campusA->id);

        $studentId = $studentRes->json('data.id');

        // Disabled student cannot log in
        $this->postJson('/api/auth/login', [
            'email' => 'mhs.ugm@kkn.local',
            'password' => 'secret123',
        ])->assertForbidden();

        // Campus admin grants login privilege
        $this->actingAs($adminA, 'sanctum')
            ->postJson("/api/admin/users/{$studentId}/toggle-privilege")
            ->assertOk()
            ->assertJsonPath('data.is_active', true);

        // Now student can log in
        $login = $this->postJson('/api/auth/login', [
            'email' => 'mhs.ugm@kkn.local',
            'password' => 'secret123',
        ])->assertOk();

        $token = $login->json('token');
        $this->app['auth']->forgetGuards();

        // Student cannot access admin CMS dashboard
        $this->withToken($token)
            ->getJson('/api/admin/dashboard')
            ->assertForbidden();

        // Admin from Campus B cannot toggle student from Campus A
        $adminB = User::factory()->create([
            'role' => User::ROLE_ADMIN,
            'campus_id' => $campusB->id,
        ]);

        $this->actingAs($adminB, 'sanctum')
            ->postJson("/api/admin/users/{$studentId}/toggle-privilege")
            ->assertForbidden();
    }

    public function test_student_can_manage_own_plan_and_must_upload_three_files_to_complete(): void
    {
        Storage::fake('local');

        $campus = Campus::create(['name' => 'Umpati', 'code' => 'umpati']);
        $student1 = User::factory()->create([
            'role' => User::ROLE_STUDENT,
            'campus_id' => $campus->id,
            'is_active' => true,
        ]);
        $student2 = User::factory()->create([
            'role' => User::ROLE_STUDENT,
            'campus_id' => $campus->id,
            'is_active' => true,
        ]);

        $createRes = $this->actingAs($student1, 'sanctum')
            ->postJson('/api/student/tasks', [
                'title' => 'Survei Lokasi Posyandu',
                'plan_notes' => 'Koordinasi dengan kepala dusun dan kader posyandu.',
                'due_date' => '2026-12-05',
            ])
            ->assertCreated()
            ->assertJsonPath('data.status', StudentTask::STATUS_PLANNED);

        $taskId = $createRes->json('data.id');

        // Cannot mark completed before uploading Laporan, Foto, and PPT
        $this->actingAs($student1, 'sanctum')
            ->postJson("/api/student/tasks/{$taskId}/toggle-complete")
            ->assertStatus(422);

        // Upload Laporan (PDF), Foto (JPG), and PPT (PDF/PPTX)
        $pdfHeader = "%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF";
        $reportFile = UploadedFile::fake()->createWithContent('laporan.pdf', $pdfHeader);
        $photoFile = UploadedFile::fake()->image('foto.jpg', 640, 480);
        $pptFile = UploadedFile::fake()->createWithContent('presentasi.pdf', $pdfHeader);

        $this->actingAs($student1, 'sanctum')
            ->post("/api/student/tasks/{$taskId}/evidence", [
                'report_file' => $reportFile,
                'photo_file' => $photoFile,
                'ppt_file' => $pptFile,
            ], ['Accept' => 'application/json'])
            ->assertOk();

        // Now student can toggle complete
        $this->actingAs($student1, 'sanctum')
            ->postJson("/api/student/tasks/{$taskId}/toggle-complete")
            ->assertOk()
            ->assertJsonPath('data.status', StudentTask::STATUS_COMPLETED);

        // Student 2 cannot edit or delete Student 1's task
        $this->actingAs($student2, 'sanctum')
            ->putJson("/api/student/tasks/{$taskId}", ['title' => 'Dibajak'])
            ->assertForbidden();

        $this->actingAs($student2, 'sanctum')
            ->deleteJson("/api/student/tasks/{$taskId}")
            ->assertForbidden();

        // Student 1 can delete their own task
        $this->actingAs($student1, 'sanctum')
            ->deleteJson("/api/student/tasks/{$taskId}")
            ->assertOk();
    }

    public function test_campus_admin_can_add_lecturer_and_lecturer_can_mandate_and_verify_student(): void
    {
        Storage::fake('local');

        $campusA = Campus::create(['name' => 'UNU Jogja', 'code' => 'unu-jogja']);
        $campusB = Campus::create(['name' => 'UBN', 'code' => 'ubn']);

        $adminA = User::factory()->create([
            'role' => User::ROLE_ADMIN,
            'campus_id' => $campusA->id,
        ]);

        // Campus admin adds a lecturer
        $lecturerRes = $this->actingAs($adminA, 'sanctum')
            ->postJson('/api/admin/users', [
                'name' => 'Dosen Pembimbing UNU',
                'email' => 'dosen.unu@kkn.local',
                'password' => 'secret123',
                'role' => User::ROLE_LECTURER,
            ])
            ->assertCreated()
            ->assertJsonPath('data.role', User::ROLE_LECTURER)
            ->assertJsonPath('data.campus_id', $campusA->id);

        $lecturer = User::findOrFail($lecturerRes->json('data.id'));

        $studentA = User::factory()->create([
            'role' => User::ROLE_STUDENT,
            'campus_id' => $campusA->id,
            'is_active' => true,
        ]);

        $studentB = User::factory()->create([
            'role' => User::ROLE_STUDENT,
            'campus_id' => $campusB->id,
            'is_active' => true,
        ]);

        // Lecturer cannot access CMS admin routes or student task creation
        $this->actingAs($lecturer, 'sanctum')
            ->getJson('/api/admin/dashboard')
            ->assertForbidden();

        $this->actingAs($lecturer, 'sanctum')
            ->getJson('/api/student/tasks')
            ->assertForbidden();

        // Lecturer cannot mandate a student from another campus
        $this->actingAs($lecturer, 'sanctum')
            ->postJson('/api/lecturer/mandates', [
                'student_id' => $studentB->id,
                'title' => 'Mandat Lintas Kampus',
            ])
            ->assertForbidden();

        // Lecturer gives mandate to student in the same campus
        $mandateRes = $this->actingAs($lecturer, 'sanctum')
            ->postJson('/api/lecturer/mandates', [
                'student_id' => $studentA->id,
                'title' => 'Susun Laporan Mingguan Desa',
                'plan_notes' => 'Kumpulkan dokumentasi dan absensi.',
            ])
            ->assertCreated()
            ->assertJsonPath('data.is_mandate', true)
            ->assertJsonPath('data.assigned_by.id', $lecturer->id);

        $mandateId = $mandateRes->json('data.id');

        // Student cannot edit or delete mandate
        $this->actingAs($studentA, 'sanctum')
            ->putJson("/api/student/tasks/{$mandateId}", ['title' => 'Ubah Mandat'])
            ->assertForbidden();

        $this->actingAs($studentA, 'sanctum')
            ->deleteJson("/api/student/tasks/{$mandateId}")
            ->assertForbidden();

        // Lecturer cannot verify Done before all 3 files are uploaded
        $this->actingAs($lecturer, 'sanctum')
            ->postJson("/api/lecturer/mandates/{$mandateId}/verify", ['verified' => true])
            ->assertStatus(422);

        // Student uploads Laporan, Foto, PPT
        $pdfHeader = "%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF";
        $this->actingAs($studentA, 'sanctum')
            ->post("/api/student/tasks/{$mandateId}/evidence", [
                'report_file' => UploadedFile::fake()->createWithContent('lap.pdf', $pdfHeader),
                'photo_file' => UploadedFile::fake()->image('foto.jpg', 400, 300),
                'ppt_file' => UploadedFile::fake()->createWithContent('ppt.pdf', $pdfHeader),
            ], ['Accept' => 'application/json'])
            ->assertOk();

        // Lecturer marks Belum (rejected), then Done (verified)
        $this->actingAs($lecturer, 'sanctum')
            ->postJson("/api/lecturer/mandates/{$mandateId}/verify", ['verified' => false])
            ->assertOk()
            ->assertJsonPath('data.verification_status', StudentTask::VERIFY_REJECTED);

        $this->actingAs($lecturer, 'sanctum')
            ->postJson("/api/lecturer/mandates/{$mandateId}/verify", ['verified' => true])
            ->assertOk()
            ->assertJsonPath('data.verification_status', StudentTask::VERIFY_VERIFIED)
            ->assertJsonPath('data.status', StudentTask::STATUS_COMPLETED);
    }

    public function test_campus_admin_and_editor_only_manage_their_own_campus_groups_and_reports(): void
    {
        $ugm = Campus::create(['name' => 'UGM', 'code' => 'ugm']);
        $ubn = Campus::create(['name' => 'UBN', 'code' => 'ubn']);

        $village = Village::create([
            'village_name' => 'Desa Isolasi',
            'district' => 'Kec I',
            'regency' => 'Kab I',
            'province' => 'DIY',
        ]);

        $groupUgm = KknGroup::create([
            'group_name' => 'Kelompok UGM 01',
            'academic_year' => '2025/2026',
            'period' => 'Gelombang I',
            'village_id' => $village->id,
            'campus_id' => $ugm->id,
            'leader_name' => 'Raka',
        ]);

        $groupUbn = KknGroup::create([
            'group_name' => 'Kelompok UBN 01',
            'academic_year' => '2025/2026',
            'period' => 'Gelombang I',
            'village_id' => $village->id,
            'campus_id' => $ubn->id,
            'leader_name' => 'Bima',
        ]);

        Report::create([
            'group_id' => $groupUgm->id,
            'title' => 'Laporan UGM',
            'slug' => 'laporan-ugm',
        ]);

        Report::create([
            'group_id' => $groupUbn->id,
            'title' => 'Laporan UBN',
            'slug' => 'laporan-ubn',
        ]);

        $editorUgm = User::factory()->create([
            'role' => User::ROLE_EDITOR,
            'campus_id' => $ugm->id,
            'is_active' => true,
        ]);

        // Editor UGM only sees UGM group & UGM report
        $this->actingAs($editorUgm, 'sanctum')
            ->getJson('/api/admin/groups')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.group_name', 'Kelompok UGM 01');

        $this->actingAs($editorUgm, 'sanctum')
            ->getJson('/api/admin/reports')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.title', 'Laporan UGM');

        // Editor UGM cannot create report for UBN group
        $this->actingAs($editorUgm, 'sanctum')
            ->postJson('/api/admin/reports', [
                'group_id' => $groupUbn->id,
                'title' => 'Coba Lintas Kampus',
            ])
            ->assertForbidden();
    }
}
