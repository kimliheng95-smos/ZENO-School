<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Department extends Model
{
    protected $fillable = [
        'campus_id',
        'name',
        'code',
        'description',
        'email',
        'phone',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
        ];
    }

    public function campus(): BelongsTo
    {
        return $this->belongsTo(Campus::class, 'campus_id');
    }

    public function majors(): HasMany
    {
        return $this->hasMany(Major::class, 'department_id');
    }

    public function teachers(): HasMany
    {
        return $this->hasMany(Teacher::class, 'department_id');
    }

    public function staff(): HasMany
    {
        return $this->hasMany(Staff::class, 'department_id');
    }
}
