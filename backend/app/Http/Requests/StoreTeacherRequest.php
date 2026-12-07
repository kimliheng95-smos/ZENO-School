<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreTeacherRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'teacher_code' => 'required|string|max:30|unique:teachers,teacher_code',
            'first_name' => 'required|string|max:100',
            'last_name' => 'required|string|max:100',
            'first_name_kh' => 'nullable|string|max:100',
            'last_name_kh' => 'nullable|string|max:100',
            'gender' => 'required|in:male,female,other',
            'date_of_birth' => 'nullable|date|before_or_equal:today',
            'email' => 'nullable|email|max:255|unique:teachers,email',
            'phone' => 'nullable|string|max:20',
            'address' => 'nullable|string',
            'department_id' => 'required|integer|exists:departments,id',
            'hire_date' => 'required|date',
            'employment_status' => 'required|in:active,inactive,resigned,terminated',
        ];
    }
}
