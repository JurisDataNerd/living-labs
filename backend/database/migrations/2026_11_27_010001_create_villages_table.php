<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('villages', function (Blueprint $table) {
            $table->id();
            $table->string('village_name');
            $table->string('district');
            $table->string('regency');
            $table->string('province');
            $table->text('description')->nullable();
            $table->timestamps();

            $table->index(['province', 'regency', 'district']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('villages');
    }
};
