
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('students', function (Blueprint $table) {
            $table->id();

            // Student Information
            $table->string('student_code', 30)->unique();

            $table->string('first_name', 100);
            $table->string('last_name', 100);

            $table->string('first_name_kh', 100)->nullable();
            $table->string('last_name_kh', 100)->nullable();

            $table->enum('gender', ['male', 'female', 'other']);

            $table->date('date_of_birth')->nullable();

            // Contact Information
            $table->string('email')->nullable()->unique();
            $table->string('phone', 20)->nullable();

            $table->text('address')->nullable();

            // Academic Information
            $table->foreignId('class_id')
                ->constrained('classes')
                ->cascadeOnUpdate()
                ->restrictOnDelete();

            $table->date('enrollment_date');

            $table->enum('status', [
                'active',
                'inactive',
                'graduated',
                'suspended'
            ])->default('active');

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('students');
    }
};
