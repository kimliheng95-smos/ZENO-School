
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('student_documents', function (Blueprint $table) {
            $table->id();

            // Student Relationship
            $table->foreignId('student_id')
                ->constrained('students')
                ->cascadeOnUpdate()
                ->restrictOnDelete();

            // Document Information
            $table->string('document_type', 100);
            $table->string('title', 200);

            // File Information
            $table->string('file_name', 255);
            $table->string('file_path', 500);
            $table->string('file_type', 100)->nullable();
            $table->unsignedBigInteger('file_size')->nullable();

            // Upload Information
            $table->foreignId('uploaded_by')
                ->nullable()
                ->constrained('users')
                ->cascadeOnUpdate()
                ->restrictOnDelete();

            $table->text('remarks')->nullable();

            $table->timestamps();

            // Indexes
            $table->index(
                ['student_id', 'document_type'],
                'student_documents_student_type_index'
            );
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('student_documents');
    }
};
