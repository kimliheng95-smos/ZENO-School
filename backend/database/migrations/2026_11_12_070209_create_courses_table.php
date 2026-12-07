
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('courses', function (Blueprint $table) {
            $table->id();

            // Course Information
            $table->string('course_code', 30)->unique();

            $table->string('name', 150);
            $table->string('name_kh', 150)->nullable();

            $table->text('description')->nullable();

            // Academic Information
            $table->foreignId('major_id')
                ->constrained('majors')
                ->cascadeOnUpdate()
                ->restrictOnDelete();

            $table->unsignedTinyInteger('credit_hours')->default(3);

            $table->unsignedTinyInteger('lecture_hours')->default(0);
            $table->unsignedTinyInteger('lab_hours')->default(0);

            $table->enum('course_type', [
                'core',
                'elective',
                'general'
            ])->default('core');

            $table->boolean('is_active')->default(true);

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('courses');
    }
};
