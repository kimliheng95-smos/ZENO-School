
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('notifications', function (Blueprint $table) {
            $table->id();

            // User Relationship
            $table->foreignId('user_id')
                ->constrained('users')
                ->cascadeOnUpdate()
                ->restrictOnDelete();

            // Notification Information
            $table->string('title', 200);
            $table->string('title_kh', 200)->nullable();

            $table->text('message');
            $table->text('message_kh')->nullable();

            // Notification Category
            $table->enum('type', [
                'general',
                'academic',
                'exam',
                'payment',
                'attendance',
                'library',
                'system'
            ])->default('general');

            // Related Record (Optional)
            $table->string('related_type', 100)->nullable();
            $table->unsignedBigInteger('related_id')->nullable();

            // Read Status
            $table->timestamp('read_at')->nullable();

            $table->timestamps();

            // Indexes
            $table->index(
                ['user_id', 'read_at'],
                'notifications_user_read_index'
            );

            $table->index(
                ['related_type', 'related_id'],
                'notifications_related_record_index'
            );
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('notifications');
    }
};
