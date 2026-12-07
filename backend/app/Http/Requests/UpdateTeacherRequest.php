<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateTeacherRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $teacher = $this->route('teacher');
        $teacherId = is_object($teacher) ? $teacher->getKey() : $teacher;

        return [
            'teacher_code' => [
                'sometimes',
                'required',
                'string',
                'max:30',
                Rule::unique('teachers', 'teacher_code')->ignore($teacherId),
            ],
            'first_name' => 'sometimes|required|string|max:100',
            'last_name' => 'sometimes|required|string|max:100',
            'first_name_kh' => 'nullable|string|max:100',
            'last_name_kh' => 'nullable|string|max:100',
            'gender' => 'sometimes|required|in:male,female,other',
            'date_of_birth' => 'nullable|date|before_or_equal:today',
            'email' => [
                'nullable',
                'email',
                'max:255',
                Rule::unique('teachers', 'email')->ignore($teacherId),
            ],
            'phone' => 'nullable|string|max:20',
            'address' => 'nullable|string',
            'department_id' => 'sometimes|required|integer|exists:departments,id',
            'hire_date' => 'sometimes|required|date',
            'employment_status' => 'sometimes|required|in:active,inactive,resigned,terminated',
        ];
    }
}
