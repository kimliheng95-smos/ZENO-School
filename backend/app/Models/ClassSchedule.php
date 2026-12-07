<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ClassSchedule extends Model
{
    protected $fillable = [
        'course_offering_id',
        'day_of_week',
        'start_time',
        'end_time',
        'room',
        'notes',
    ];

    // Schedule belongs to one Course Offering
    public function courseOffering(): BelongsTo
    {
        return $this->belongsTo(CourseOffering::class, 'course_offering_id');
    }
}