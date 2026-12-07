
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('fee_types', function (Blueprint $table) {
            $table->id();

            // Fee Type Information
            $table->string('name', 150)->unique();
            $table->string('name_kh', 150)->nullable();

            $table->string('code', 30)->unique();

            $table->text('description')->nullable();

            // Fee Configuration
            $table->decimal('default_amount', 10, 2)->default(0);

            $table->boolean('is_recurring')->default(false);
            $table->boolean('is_active')->default(true);

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('fee_types');
    }
};
