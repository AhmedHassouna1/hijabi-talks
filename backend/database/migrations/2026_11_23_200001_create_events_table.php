<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('events', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique()->index();
            $table->string('title_ar');
            $table->string('title_en');
            $table->text('summary_ar')->nullable();
            $table->text('summary_en')->nullable();
            $table->longText('description_ar');
            $table->longText('description_en');
            $table->string('category')->default('conference')->index();
            $table->string('cover_image');
            $table->string('location_name_ar');
            $table->string('location_name_en');
            $table->string('address_ar')->nullable();
            $table->string('address_en')->nullable();
            $table->string('google_maps_url')->nullable();
            $table->dateTime('start_date')->index();
            $table->dateTime('end_date');
            $table->integer('capacity')->default(100);
            $table->boolean('is_featured')->default(false)->index();
            $table->string('status')->default('draft')->index();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('events');
    }
};
