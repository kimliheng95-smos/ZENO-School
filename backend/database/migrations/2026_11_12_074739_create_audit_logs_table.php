
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('audit_logs', function (Blueprint $table) {
            $table->id();

            // User who performed the action
            $table->foreignId('user_id')
                ->nullable()
                ->constrained('users')
                ->cascadeOnUpdate()
                ->restrictOnDelete();

            // Activity Information
            $table->string('action', 100);
            $table->string('module', 100);

            $table->string('description')->nullable();

            // Record Information
            $table->string('record_type', 100)->nullable();
            $table->unsignedBigInteger('record_id')->nullable();

            // Request Information
            $table->string('ip_address', 45)->nullable();
            $table->text('user_agent')->nullable();

            // Store old and new data
            $table->json('old_values')->nullable();
            $table->json('new_values')->nullable();

            $table->timestamps();

            // Indexes for searching audit history
            $table->index(['module', 'created_at']);
            $table->index(['record_type', 'record_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('audit_logs');
    }
};
