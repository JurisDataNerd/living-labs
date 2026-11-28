<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('student_tasks', function (Blueprint $table) {
            $table->foreignId('assigned_by')->nullable()->after('user_id')->constrained('users')->nullOnDelete();
            $table->boolean('is_mandate')->default(false)->after('program_id')->index();
        });
    }

    public function down(): void
    {
        Schema::table('student_tasks', function (Blueprint $table) {
            $table->dropConstrainedForeignId('assigned_by');
            $table->dropColumn('is_mandate');
        });
    }
};
