
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('payments', function (Blueprint $table) {
            $table->id();

            // Student Fee Relationship
            $table->foreignId('student_fee_id')
                ->constrained('student_fees')
                ->cascadeOnUpdate()
                ->restrictOnDelete();

            // Receipt Information
            $table->string('receipt_number', 50)->unique();

            // Payment Information
            $table->decimal('amount', 10, 2);

            $table->enum('payment_method', [
                'cash',
                'bank_transfer',
                'aba_payway',
                'other'
            ]);

            $table->string('transaction_reference', 150)
                ->nullable()
                ->unique();

            $table->dateTime('payment_date')->nullable();

            $table->enum('status', [
                'pending',
                'completed',
                'failed',
                'refunded'
            ])->default('pending');

            // User who received the payment
            $table->foreignId('received_by')
                ->nullable()
                ->constrained('users')
                ->cascadeOnUpdate()
                ->restrictOnDelete();

            $table->text('remarks')->nullable();

            $table->timestamps();

            // Indexes
            $table->index(
                ['student_fee_id', 'status'],
                'payments_fee_status_index'
            );

            $table->index('payment_date');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('payments');
    }
};
