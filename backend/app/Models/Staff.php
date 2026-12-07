<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Staff extends Model
{
    protected $fillable = [
        'staff_code',
        'first_name',
        'last_name',
        'first_name_kh',
        'last_name_kh',
        'gender',
        'date_of_birth',
        'email',
        'phone',
        'address',
        'department_id',
        'position',
        'hire_date',
        'employment_status',
        'salary',
    ];

    protected function casts(): array
    {
        return [
            'date_of_birth' => 'date',
            'hire_date' => 'date',
            'salary' => 'decimal:2',
        ];
    }

    // Staff belongs to one Department
    public function department(): BelongsTo
    {
        return $this->belongsTo(Department::class, 'department_id');
    }
}
