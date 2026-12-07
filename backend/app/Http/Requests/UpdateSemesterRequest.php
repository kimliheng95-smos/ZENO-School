<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateSemesterRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $semester = $this->route('semester');

        $academicYearId = $this->input(
            'academic_year_id',
            $semester->academic_year_id
        );

        $startDate = $this->input(
            'start_date',
            $semester->start_date->format('Y-m-d')
        );

        return [
            'academic_year_id' => [
                'sometimes',
                'required',
                'integer',
                'exists:academic_years,id',
            ],

            'name' => [
                'sometimes',
                'required',
                'string',
                'max:50',
                Rule::unique('semesters', 'name')
                    ->where('academic_year_id', $academicYearId)
                    ->ignore($semester->id),
            ],

            'semester_number' => [
                'sometimes',
                'required',
                'integer',
                'min:1',
                'max:10',
            ],

            'start_date' => [
                'sometimes',
                'required',
                'date',
            ],

            'end_date' => [
                'sometimes',
                'required',
                'date',
                'after_or_equal:' . $startDate,
            ],

            'is_current' => [
                'sometimes',
                'required',
                'boolean',
            ],

            'is_active' => [
                'sometimes',
                'required',
                'boolean',
            ],
        ];
    }
}
