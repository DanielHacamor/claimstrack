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
        Schema::create('claims', function (Blueprint $table) {
            $table->id();
            $table->string('claim_number', 30)->unique();
            $table->foreignId('policy_id')->constrained();
            $table->foreignId('customer_id')->constrained('users');
            $table->date('incident_date');
            $table->text('description');
            $table->decimal('claim_amount', 12, 2);
            $table->enum('status', ['submitted', 'under_review', 'need_info', 'approved', 'rejected', 'paid'])->default('submitted');
            $table->foreignId('officer_id')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->index('status');
            $table->index('customer_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('claims');
    }
};
