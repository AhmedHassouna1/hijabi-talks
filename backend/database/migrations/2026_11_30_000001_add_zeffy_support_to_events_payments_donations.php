<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('events', function (Blueprint $table) {
            $table->string('zeffy_form_url')->nullable()->after('google_maps_url');
            $table->string('zeffy_campaign_id')->nullable()->index()->after('zeffy_form_url');
            $table->string('currency', 3)->default('CAD')->after('capacity');
        });

        Schema::table('payments', function (Blueprint $table) {
            $table->string('provider', 32)->default('zeffy')->index()->after('payment_method');
            $table->string('external_transaction_id')->nullable()->unique()->after('stripe_payment_intent_id');
        });

        Schema::table('donations', function (Blueprint $table) {
            $table->string('provider', 32)->default('zeffy')->index()->after('payment_method');
            $table->string('external_transaction_id')->nullable()->unique()->after('stripe_payment_intent_id');
            $table->string('receipt_provider', 32)->default('zeffy')->after('receipt_sent_at');
        });
    }

    public function down(): void
    {
        Schema::table('events', function (Blueprint $table) {
            $table->dropColumn(['zeffy_form_url', 'zeffy_campaign_id', 'currency']);
        });

        Schema::table('payments', function (Blueprint $table) {
            $table->dropUnique(['external_transaction_id']);
            $table->dropColumn(['provider', 'external_transaction_id']);
        });

        Schema::table('donations', function (Blueprint $table) {
            $table->dropUnique(['external_transaction_id']);
            $table->dropColumn(['provider', 'external_transaction_id', 'receipt_provider']);
        });
    }
};
