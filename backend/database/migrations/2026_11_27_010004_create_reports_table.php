<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('reports', function (Blueprint $table) {
            $table->id();
            $table->foreignId('group_id')->constrained('kkn_groups')->cascadeOnDelete();
            $table->string('title');
            $table->string('slug')->unique();
            $table->text('abstract')->nullable();
            $table->string('report_file')->nullable();
            $table->string('report_mime_type', 120)->nullable();
            $table->longText('content')->nullable();
            $table->string('publication_status', 20)->default('draft')->index();
            $table->timestamp('published_at')->nullable()->index();
            $table->timestamps();
        });

        Schema::create('category_report', function (Blueprint $table) {
            $table->foreignId('category_id')->constrained('categories')->cascadeOnDelete();
            $table->foreignId('report_id')->constrained('reports')->cascadeOnDelete();
            $table->primary(['category_id', 'report_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('category_report');
        Schema::dropIfExists('reports');
    }
};
