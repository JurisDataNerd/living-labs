<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('reports', function (Blueprint $table) {
            $table->string('processing_status', 20)->default('idle')->after('published_at')->index();
            $table->longText('extracted_text')->nullable()->after('processing_status');
            $table->json('extracted_metadata')->nullable()->after('extracted_text');
            $table->text('processing_error')->nullable()->after('extracted_metadata');
        });
    }

    public function down(): void
    {
        Schema::table('reports', function (Blueprint $table) {
            $table->dropColumn([
                'processing_status',
                'extracted_text',
                'extracted_metadata',
                'processing_error',
            ]);
        });
    }
};
