<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateUniversityClassRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $class = $this->route('university_class');

        return [
            'major_id' => 'sometimes|required|integer|exists:majors,id',
            'academic_year_id' => 'sometimes|required|integer|exists:academic_years,id',
            'semester_id' => 'sometimes|required|integer|exists:semesters,id',
            'name' => 'sometimes|required|string|max:100',

            'code' => [
                'sometimes',
                'required',
                'string',
                'max:30',
                Rule::unique('classes', 'code')->ignore($class),
            ],

            'year_level' => 'sometimes|required|integer|min:1|max:10',
            'capacity' => 'sometimes|required|integer|min:1',
            'room' => 'nullable|string|max:50',
            'schedule' => 'nullable|string|max:255',
            'is_active' => 'sometimes|required|boolean',
        ];
    }
}
