
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('settings', function (Blueprint $table) {
            $table->id();

            // Setting Identification
            $table->string('key', 150)->unique();

            // Setting Value
            $table->longText('value')->nullable();

            // Setting Information
            $table->string('group', 100)->default('general');
            $table->string('type', 50)->default('text');

            $table->string('description')->nullable();

            // Public or Private Setting
            $table->boolean('is_public')->default(false);

            $table->timestamps();

            // Index
            $table->index('group');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('settings');
    }
};
