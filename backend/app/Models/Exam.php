<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Exam extends Model
{
    protected $fillable = [
        'course_offering_id',
        'name',
        'exam_type',
        'exam_date',
        'start_time',
        'end_time',
        'max_score',
        'room',
        'instructions',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'exam_date' => 'date',
            'max_score' => 'decimal:2',
        ];
    }

    // Exam belongs to one Course Offering
    public function courseOffering(): BelongsTo
    {
        return $this->belongsTo(CourseOffering::class, 'course_offering_id');
    }

    // Exam has many Exam Results
    public function examResults(): HasMany
    {
        return $this->hasMany(ExamResult::class, 'exam_id');
    }
}
