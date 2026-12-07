<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateAcademicYearRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $academicYear = $this->route('academic_year');

        return [
            'name' => [
                'sometimes',
                'required',
                'string',
                'max:20',
                Rule::unique('academic_years', 'name')->ignore($academicYear),
            ],

            'start_date' => 'sometimes|required|date',

            'end_date' => [
                'sometimes',
                'required',
                'date',
                'after_or_equal:start_date',
            ],

            'is_current' => 'sometimes|required|boolean',
            'is_active' => 'sometimes|required|boolean',
        ];
    }
}
