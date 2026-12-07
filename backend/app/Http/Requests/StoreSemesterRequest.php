<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreSemesterRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'academic_year_id' => 'required|integer|exists:academic_years,id',

            'name' => [
                'required',
                'string',
                'max:50',
                Rule::unique('semesters', 'name')
                    ->where('academic_year_id', $this->academic_year_id),
            ],

            'semester_number' => 'required|integer|min:1|max:10',

            'start_date' => 'required|date',

            'end_date' => 'required|date|after_or_equal:start_date',

            'is_current' => 'required|boolean',

            'is_active' => 'required|boolean',
        ];
    }
}
