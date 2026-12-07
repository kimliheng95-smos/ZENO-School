
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('class_schedules', function (Blueprint $table) {
            $table->id();

            // Course Offering Relationship
            $table->foreignId('course_offering_id')
                ->constrained('course_offerings')
                ->cascadeOnUpdate()
                ->restrictOnDelete();

            // Schedule Information
            $table->enum('day_of_week', [
                'monday',
                'tuesday',
                'wednesday',
                'thursday',
                'friday',
                'saturday',
                'sunday'
            ]);

            $table->time('start_time');
            $table->time('end_time');

            $table->string('room', 50)->nullable();
            $table->string('notes')->nullable();

            $table->timestamps();

            // Prevent duplicate schedule at the same time
            $table->unique(
                [
                    'course_offering_id',
                    'day_of_week',
                    'start_time'
                ],
                'class_schedules_offering_day_start_unique'
            );
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('class_schedules');
    }
};
