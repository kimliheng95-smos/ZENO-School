
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('exam_results', function (Blueprint $table) {
            $table->id();

            // Exam Relationship
            $table->foreignId('exam_id')
                ->constrained('exams')
                ->cascadeOnUpdate()
                ->restrictOnDelete();

            // Student Relationship
            $table->foreignId('student_id')
                ->constrained('students')
                ->cascadeOnUpdate()
                ->restrictOnDelete();

            // Exam Result Information
            $table->decimal('score', 5, 2);

            $table->text('remarks')->nullable();

            $table->foreignId('graded_by')
                ->nullable()
                ->constrained('users')
                ->cascadeOnUpdate()
                ->restrictOnDelete();

            $table->timestamp('graded_at')->nullable();

            $table->timestamps();

            // One result per student for each exam
            $table->unique(
                ['exam_id', 'student_id'],
                'exam_results_exam_student_unique'
            );
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('exam_results');
    }
};
