
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('student_fees', function (Blueprint $table) {
            $table->id();

            // Student Relationship
            $table->foreignId('student_id')
                ->constrained('students')
                ->cascadeOnUpdate()
                ->restrictOnDelete();

            // Fee Type Relationship
            $table->foreignId('fee_type_id')
                ->constrained('fee_types')
                ->cascadeOnUpdate()
                ->restrictOnDelete();

            // Fee Information
            $table->string('description')->nullable();

            $table->decimal('amount', 10, 2);
            $table->decimal('discount_amount', 10, 2)->default(0);

            $table->date('due_date');

            $table->enum('status', [
                'pending',
                'partially_paid',
                'paid',
                'overdue',
                'cancelled'
            ])->default('pending');

            $table->text('remarks')->nullable();

            $table->timestamps();

            // Indexes
            $table->index(
                ['student_id', 'status'],
                'student_fees_student_status_index'
            );

            $table->index('due_date');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('student_fees');
    }
};
