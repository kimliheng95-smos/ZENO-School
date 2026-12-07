<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateStudentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $student = $this->route('student');

        $studentId = is_object($student)
            ? $student->getKey()
            : $student;

        return [
            'student_code' => 'sometimes|required|string|max:30|unique:students,student_code,' . $studentId,
            'first_name' => 'sometimes|required|string|max:100',
            'last_name' => 'sometimes|required|string|max:100',
            'first_name_kh' => 'nullable|string|max:100',
            'last_name_kh' => 'nullable|string|max:100',
            'gender' => 'sometimes|required|in:male,female,other',
            'date_of_birth' => 'nullable|date|before_or_equal:today',
            'email' => 'nullable|email|max:255|unique:students,email,' . $studentId,
            'phone' => 'nullable|string|max:20',
            'address' => 'nullable|string',
            'class_id' => 'sometimes|required|integer|exists:classes,id',
            'enrollment_date' => 'sometimes|required|date',
            'status' => 'sometimes|required|in:active,inactive,graduated,suspended',
        ];
    }
}
