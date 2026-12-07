<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class FeeType extends Model
{
    protected $fillable = [
        'name',
        'name_kh',
        'code',
        'description',
        'default_amount',
        'is_recurring',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'default_amount' => 'decimal:2',
            'is_recurring' => 'boolean',
            'is_active' => 'boolean',
        ];
    }

    // Fee Type has many Student Fees
    public function studentFees(): HasMany
    {
        return $this->hasMany(StudentFee::class, 'fee_type_id');
    }
}
