
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('announcements', function (Blueprint $table) {
            $table->id();

            // User who created the announcement
            $table->foreignId('created_by')
                ->constrained('users')
                ->cascadeOnUpdate()
                ->restrictOnDelete();

            // Announcement Information
            $table->string('title', 200);
            $table->string('title_kh', 200)->nullable();

            $table->text('content');
            $table->text('content_kh')->nullable();

            $table->enum('type', [
                'general',
                'academic',
                'exam',
                'event',
                'holiday',
                'urgent'
            ])->default('general');

            $table->enum('target_audience', [
                'all',
                'students',
                'teachers',
                'staff'
            ])->default('all');

            $table->dateTime('published_at')->nullable();
            $table->dateTime('expires_at')->nullable();

            $table->boolean('is_published')->default(false);
            $table->boolean('is_pinned')->default(false);

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('announcements');
    }
};
