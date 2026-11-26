<?php

use App\Enums\ApplicationStatus;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('recruitment_applications', function (Blueprint $table) {
            $table->id();
            $table->string('application_number')->unique();
            $table->foreignId('recruitment_form_id')->constrained('recruitment_forms')->cascadeOnDelete();
            $table->string('applicant_name');
            $table->string('applicant_email')->index();
            $table->string('applicant_phone', 30)->nullable();
            $table->json('answers');
            $table->json('attachments')->nullable();
            $table->string('status', 32)->default(ApplicationStatus::PENDING->value)->index();
            $table->text('admin_notes')->nullable();
            $table->foreignId('reviewed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('reviewed_at')->nullable();
            $table->foreignId('promoted_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('recruitment_applications');
    }
};
