<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('kkn_groups', function (Blueprint $table) {
            $table->id();
            $table->string('group_name');
            $table->string('academic_year', 20);
            $table->string('period', 50);
            $table->foreignId('village_id')->constrained('villages')->restrictOnDelete();
            $table->text('description')->nullable();
            $table->string('leader_name');
            $table->string('status', 30)->default('active')->index();
            $table->timestamps();

            $table->index(['academic_year', 'period']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('kkn_groups');
    }
};
