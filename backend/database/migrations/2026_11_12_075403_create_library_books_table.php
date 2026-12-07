
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('library_books', function (Blueprint $table) {
            $table->id();

            // Book Identification
            $table->string('isbn', 20)->nullable()->unique();
            $table->string('title', 200);
            $table->string('title_kh', 200)->nullable();

            // Book Information
            $table->string('author', 150)->nullable();
            $table->string('publisher', 150)->nullable();
            $table->string('category', 100)->nullable();
            $table->unsignedSmallInteger('publication_year')->nullable();

            // Inventory
            $table->unsignedSmallInteger('total_copies')->default(1);
            $table->unsignedSmallInteger('available_copies')->default(1);

            // Location
            $table->string('shelf_location', 100)->nullable();

            $table->text('description')->nullable();

            $table->boolean('is_active')->default(true);

            $table->timestamps();

            // Indexes
            $table->index('title');
            $table->index('category');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('library_books');
    }
};
