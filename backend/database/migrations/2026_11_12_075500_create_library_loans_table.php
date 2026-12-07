
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('library_loans', function (Blueprint $table) {
            $table->id();

            // Student Relationship
            $table->foreignId('student_id')
                ->constrained('students')
                ->cascadeOnUpdate()
                ->restrictOnDelete();

            // Book Relationship
            $table->foreignId('book_id')
                ->constrained('library_books')
                ->cascadeOnUpdate()
                ->restrictOnDelete();

            // Staff User who processed the loan
            $table->foreignId('borrowed_by')
                ->nullable()
                ->constrained('users')
                ->cascadeOnUpdate()
                ->restrictOnDelete();

            // Loan Information
            $table->date('loan_date');
            $table->date('due_date');
            $table->date('return_date')->nullable();

            // Loan Status
            $table->enum('status', [
                'borrowed',
                'returned',
                'overdue',
                'lost'
            ])->default('borrowed');

            // Fine Information
            $table->decimal('fine_amount', 10, 2)->default(0);
            $table->boolean('fine_paid')->default(false);

            $table->text('remarks')->nullable();

            $table->timestamps();

            // Indexes
            $table->index(
                ['student_id', 'status'],
                'library_loans_student_status_index'
            );

            $table->index('due_date');
            $table->index('book_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('library_loans');
    }
};
