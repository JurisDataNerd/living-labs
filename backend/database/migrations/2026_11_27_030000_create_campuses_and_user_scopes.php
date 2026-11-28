<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('campuses', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('code', 50)->unique();
            $table->text('description')->nullable();
            $table->boolean('is_active')->default(true)->index();
            $table->timestamps();
        });

        Schema::table('users', function (Blueprint $table) {
            $table->foreignId('campus_id')->nullable()->after('role')->constrained('campuses')->nullOnDelete();
            $table->foreignId('group_id')->nullable()->after('campus_id')->constrained('kkn_groups')->nullOnDelete();
            $table->boolean('is_active')->default(true)->after('group_id')->index();
        });

        Schema::table('kkn_groups', function (Blueprint $table) {
            $table->foreignId('campus_id')->nullable()->after('village_id')->constrained('campuses')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('kkn_groups', function (Blueprint $table) {
            $table->dropConstrainedForeignId('campus_id');
        });

        Schema::table('users', function (Blueprint $table) {
            $table->dropConstrainedForeignId('group_id');
            $table->dropConstrainedForeignId('campus_id');
            $table->dropColumn('is_active');
        });

        Schema::dropIfExists('campuses');
    }
};
