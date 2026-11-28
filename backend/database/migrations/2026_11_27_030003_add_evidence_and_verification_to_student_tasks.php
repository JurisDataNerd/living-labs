<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('student_tasks', function (Blueprint $table) {
            $table->string('submission_report_path')->nullable()->after('completed_at');
            $table->string('submission_photo_path')->nullable()->after('submission_report_path');
            $table->string('submission_ppt_path')->nullable()->after('submission_photo_path');
            $table->timestamp('submitted_at')->nullable()->after('submission_ppt_path');
            $table->string('verification_status', 20)->default('pending')->after('submitted_at')->index();
            $table->foreignId('verified_by')->nullable()->after('verification_status')->constrained('users')->nullOnDelete();
            $table->timestamp('verified_at')->nullable()->after('verified_by');
            $table->text('verification_notes')->nullable()->after('verified_at');
        });
    }

    public function down(): void
    {
        Schema::table('student_tasks', function (Blueprint $table) {
            $table->dropConstrainedForeignId('verified_by');
            $table->dropColumn([
                'submission_report_path',
                'submission_photo_path',
                'submission_ppt_path',
                'submitted_at',
                'verification_status',
                'verified_at',
                'verification_notes',
            ]);
        });
    }
};
