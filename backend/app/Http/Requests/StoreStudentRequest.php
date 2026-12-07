<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreStudentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'student_code' => 'required|string|max:30|unique:students,student_code',

            'first_name' => 'required|string|max:100',
            'last_name' => 'required|string|max:100',

            'first_name_kh' => 'nullable|string|max:100',
            'last_name_kh' => 'nullable|string|max:100',

            'gender' => 'required|in:male,female,other',

            'date_of_birth' => 'nullable|date|before_or_equal:today',

            'email' => 'nullable|email|max:255|unique:students,email',

            'phone' => 'nullable|string|max:20',
            'address' => 'nullable|string',

            'class_id' => 'required|integer|exists:classes,id',

            'enrollment_date' => 'required|date',

            'status' => 'required|in:active,inactive,graduated,suspended',
        ];
    }
}
