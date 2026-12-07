<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class EventRegistration extends Model
{
    protected $fillable = [
        'event_id',
        'student_id',
        'registered_at',
        'status',
        'attendance_status',
        'remarks',
    ];

    protected function casts(): array
    {
        return [
            'registered_at' => 'datetime',
        ];
    }

    // Registration belongs to one Event
    public function event(): BelongsTo
    {
        return $this->belongsTo(Event::class, 'event_id');
    }

    // Registration belongs to one Student
    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class, 'student_id');
    }
}