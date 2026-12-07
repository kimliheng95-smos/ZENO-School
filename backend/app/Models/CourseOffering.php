<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class CourseOffering extends Model
{
    protected $fillable = [
        'course_id',
        'class_id',
        'teacher_id',
        'semester_id',
        'offering_code',
        'section_name',
        'capacity',
        'room',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'capacity' => 'integer',
        ];
    }

    public function course(): BelongsTo
    {
        return $this->belongsTo(Course::class, 'course_id');
    }

    public function studentClass(): BelongsTo
    {
        return $this->belongsTo(UniversityClass::class, 'class_id');
    }

    public function teacher(): BelongsTo
    {
        return $this->belongsTo(Teacher::class, 'teacher_id');
    }

    public function semester(): BelongsTo
    {
        return $this->belongsTo(Semester::class, 'semester_id');
    }

    public function enrollments(): HasMany
    {
        return $this->hasMany(Enrollment::class, 'course_offering_id');
    }

    public function attendances(): HasMany
    {
        return $this->hasMany(Attendance::class, 'course_offering_id');
    }

    public function schedules(): HasMany
    {
        return $this->hasMany(ClassSchedule::class, 'course_offering_id');
    }

    public function exams(): HasMany
    {
        return $this->hasMany(Exam::class, 'course_offering_id');
    }
}
