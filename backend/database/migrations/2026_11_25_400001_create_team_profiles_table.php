<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('team_profiles', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->unique()->constrained('users')->cascadeOnDelete();
            $table->string('job_title_ar');
            $table->string('job_title_en');
            $table->string('department')->default('operations');
            $table->text('bio_ar')->nullable();
            $table->text('bio_en')->nullable();
            $table->string('emergency_contact')->nullable();
            $table->boolean('is_lead')->default(false);
            $table->timestamps();

            $table->index('department');
            $table->index('is_lead');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('team_profiles');
    }
};
