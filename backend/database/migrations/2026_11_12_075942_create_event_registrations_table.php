
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('event_registrations', function (Blueprint $table) {
            $table->id();

            // Event Relationship
            $table->foreignId('event_id')
                ->constrained('events')
                ->cascadeOnUpdate()
                ->restrictOnDelete();

            // Student Relationship
            $table->foreignId('student_id')
                ->constrained('students')
                ->cascadeOnUpdate()
                ->restrictOnDelete();

            // Registration Information
            $table->dateTime('registered_at');

            $table->enum('status', [
                'registered',
                'confirmed',
                'cancelled'
            ])->default('registered');

            // Attendance Information
            $table->enum('attendance_status', [
                'not_marked',
                'attended',
                'absent'
            ])->default('not_marked');

            $table->text('remarks')->nullable();

            $table->timestamps();

            // Prevent duplicate registration
            $table->unique(
                ['event_id', 'student_id'],
                'event_registrations_event_student_unique'
            );

            // Indexes
            $table->index(
                ['student_id', 'status'],
                'event_registrations_student_status_index'
            );
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('event_registrations');
    }
};
