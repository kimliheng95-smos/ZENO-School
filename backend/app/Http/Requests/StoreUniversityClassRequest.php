<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreUniversityClassRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'major_id' => 'required|integer|exists:majors,id',
            'academic_year_id' => 'required|integer|exists:academic_years,id',
            'semester_id' => 'required|integer|exists:semesters,id',
            'name' => 'required|string|max:100',
            'code' => 'required|string|max:30|unique:classes,code',
            'year_level' => 'required|integer|min:1|max:10',
            'capacity' => 'required|integer|min:1',
            'room' => 'nullable|string|max:50',
            'schedule' => 'nullable|string|max:255',
            'is_active' => 'required|boolean',
        ];
    }
}
