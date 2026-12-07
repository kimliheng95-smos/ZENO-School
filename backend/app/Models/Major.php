<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Major extends Model
{
    protected $fillable = [
        'department_id',
        'name',
        'code',
        'description',
        'duration_years',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'duration_years' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    // Major belongs to one Department
    public function department(): BelongsTo
    {
        return $this->belongsTo(Department::class, 'department_id');
    }

    // Major has many Classes
    public function classes(): HasMany
    {
        return $this->hasMany(UniversityClass::class, 'major_id');
    }

    // Major has many Courses
    public function courses(): HasMany
    {
        return $this->hasMany(Course::class, 'major_id');
    }
}
