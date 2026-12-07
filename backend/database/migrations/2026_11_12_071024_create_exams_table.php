
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('exams', function (Blueprint $table) {
            $table->id();

            // Course Offering Relationship
            $table->foreignId('course_offering_id')
                ->constrained('course_offerings')
                ->cascadeOnUpdate()
                ->restrictOnDelete();

            // Exam Information
            $table->string('name', 100);

            $table->enum('exam_type', [
                'quiz',
                'assignment',
                'midterm',
                'final',
                'practical'
            ]);

            $table->date('exam_date');
            $table->time('start_time');
            $table->time('end_time');

            $table->decimal('max_score', 5, 2)->default(100);

            $table->string('room', 50)->nullable();
            $table->text('instructions')->nullable();

            $table->enum('status', [
                'scheduled',
                'ongoing',
                'completed',
                'cancelled'
            ])->default('scheduled');

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('exams');
    }
};
