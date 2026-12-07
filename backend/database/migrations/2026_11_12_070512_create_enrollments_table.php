
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('enrollments', function (Blueprint $table) {
            $table->id();

            // Student Relationship
            $table->foreignId('student_id')
                ->constrained('students')
                ->cascadeOnUpdate()
                ->restrictOnDelete();

            // Course Offering Relationship
            $table->foreignId('course_offering_id')
                ->constrained('course_offerings')
                ->cascadeOnUpdate()
                ->restrictOnDelete();

            // Enrollment Information
            $table->date('enrollment_date');

            $table->enum('status', [
                'enrolled',
                'dropped',
                'completed',
                'failed'
            ])->default('enrolled');

            // Academic Results
            $table->decimal('midterm_score', 5, 2)->nullable();
            $table->decimal('final_score', 5, 2)->nullable();
            $table->decimal('total_score', 5, 2)->nullable();

            $table->string('letter_grade', 2)->nullable();

            $table->decimal('grade_point', 3, 2)->nullable();

            $table->text('remarks')->nullable();

            $table->timestamps();

            // Prevent duplicate enrollment
            $table->unique(
                ['student_id', 'course_offering_id'],
                'enrollments_student_offering_unique'
            );
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('enrollments');
    }
};
