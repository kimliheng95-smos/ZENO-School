
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('events', function (Blueprint $table) {
            $table->id();

            // Event Information
            $table->string('title', 200);
            $table->string('title_kh', 200)->nullable();

            $table->text('description')->nullable();
            $table->text('description_kh')->nullable();

            // Event Category
            $table->enum('event_type', [
                'academic',
                'workshop',
                'seminar',
                'competition',
                'sports',
                'ceremony',
                'other'
            ])->default('other');

            // Event Location
            $table->string('location', 200)->nullable();

            // Event Schedule
            $table->dateTime('start_date');
            $table->dateTime('end_date');

            // Event Organizer
            $table->foreignId('created_by')
                ->constrained('users')
                ->cascadeOnUpdate()
                ->restrictOnDelete();

            // Event Status
            $table->enum('status', [
                'upcoming',
                'ongoing',
                'completed',
                'cancelled'
            ])->default('upcoming');

            // Publication
            $table->boolean('is_published')->default(false);

            $table->timestamps();

            // Indexes
            $table->index(['status', 'start_date']);
            $table->index('event_type');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('events');
    }
};
