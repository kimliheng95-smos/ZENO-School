
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('staff', function (Blueprint $table) {
            $table->id();

            // Staff Information
            $table->string('staff_code', 30)->unique();

            $table->string('first_name', 100);
            $table->string('last_name', 100);

            $table->string('first_name_kh', 100)->nullable();
            $table->string('last_name_kh', 100)->nullable();

            $table->enum('gender', [
                'male',
                'female',
                'other'
            ]);

            $table->date('date_of_birth')->nullable();

            $table->string('email')->nullable()->unique();
            $table->string('phone', 20)->nullable();
            $table->text('address')->nullable();

            // Department Relationship
            $table->foreignId('department_id')
                ->constrained('departments')
                ->cascadeOnUpdate()
                ->restrictOnDelete();

            // Employment Information
            $table->string('position', 100);

            $table->date('hire_date');

            $table->enum('employment_status', [
                'active',
                'inactive',
                'resigned',
                'terminated'
            ])->default('active');

            $table->decimal('salary', 10, 2)->nullable();

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('staff');
    }
};
