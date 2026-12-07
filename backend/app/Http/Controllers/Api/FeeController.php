<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\FeeType;
use App\Models\Payment;
use App\Models\StudentFee;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class FeeController extends Controller
{
    public function index(): JsonResponse
    {
        $fees = StudentFee::with([
            'student.studentClass',
            'feeType',
            'payments',
        ])->latest()->get();

        return response()->json([
            'success' => true,
            'message' => 'Student fees retrieved successfully.',
            'data' => $fees,
        ], 200);
    }

    public function feeTypes(): JsonResponse
    {
        $types = FeeType::orderBy('name')->get();

        return response()->json([
            'success' => true,
            'message' => 'Fee types retrieved successfully.',
            'data' => $types,
        ], 200);
    }

    public function storeFeeType(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:150',
            'name_kh' => 'nullable|string|max:150',
            'code' => 'required|string|max:30|unique:fee_types,code',
            'description' => 'nullable|string',
            'default_amount' => 'required|numeric|min:0',
            'is_recurring' => 'sometimes|boolean',
            'is_active' => 'sometimes|boolean',
        ]);

        $feeType = FeeType::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Fee type created successfully.',
            'data' => $feeType,
        ], 201);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'student_id' => 'required|integer|exists:students,id',
            'fee_type_id' => 'required|integer|exists:fee_types,id',
            'description' => 'nullable|string|max:255',
            'amount' => 'required|numeric|min:0',
            'discount_amount' => 'sometimes|numeric|min:0',
            'due_date' => 'required|date',
            'status' => ['sometimes', Rule::in(['pending', 'partially_paid', 'paid', 'overdue', 'cancelled'])],
            'remarks' => 'nullable|string',
        ]);

        $validated['discount_amount'] = $validated['discount_amount'] ?? 0;
        $validated['status'] = $validated['status'] ?? 'pending';

        $fee = StudentFee::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Student fee created successfully.',
            'data' => $fee->load(['student.studentClass', 'feeType', 'payments']),
        ], 201);
    }

    public function update(Request $request, StudentFee $studentFee): JsonResponse
    {
        $validated = $request->validate([
            'student_id' => 'sometimes|required|integer|exists:students,id',
            'fee_type_id' => 'sometimes|required|integer|exists:fee_types,id',
            'description' => 'sometimes|nullable|string|max:255',
            'amount' => 'sometimes|required|numeric|min:0',
            'discount_amount' => 'sometimes|numeric|min:0',
            'due_date' => 'sometimes|required|date',
            'status' => ['sometimes', Rule::in(['pending', 'partially_paid', 'paid', 'overdue', 'cancelled'])],
            'remarks' => 'sometimes|nullable|string',
        ]);

        $studentFee->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Student fee updated successfully.',
            'data' => $studentFee->fresh()->load(['student.studentClass', 'feeType', 'payments']),
        ], 200);
    }

    public function destroy(StudentFee $studentFee): JsonResponse
    {
        if ($studentFee->payments()->exists()) {
            return response()->json([
                'success' => false,
                'message' => 'Cannot delete fee record with existing payments.',
            ], 409);
        }

        $studentFee->delete();

        return response()->json([
            'success' => true,
            'message' => 'Student fee deleted successfully.',
        ], 200);
    }

    public function recordPayment(Request $request, StudentFee $studentFee): JsonResponse
    {
        $validated = $request->validate([
            'amount' => 'required|numeric|min:0.01',
            'payment_method' => ['required', Rule::in(['cash', 'bank_transfer', 'aba_payway', 'other'])],
            'transaction_reference' => 'nullable|string|max:150|unique:payments,transaction_reference',
            'payment_date' => 'nullable|date',
            'remarks' => 'nullable|string',
        ]);

        $payment = Payment::create([
            'student_fee_id' => $studentFee->id,
            'receipt_number' => 'RCP-' . strtoupper(Str::random(8)),
            'amount' => $validated['amount'],
            'payment_method' => $validated['payment_method'],
            'transaction_reference' => $validated['transaction_reference'] ?? null,
            'payment_date' => $validated['payment_date'] ?? now(),
            'status' => 'completed',
            'remarks' => $validated['remarks'] ?? null,
        ]);

        $totalPaid = $studentFee->payments()->where('status', 'completed')->sum('amount');
        $netAmount = max(0, (float) $studentFee->amount - (float) $studentFee->discount_amount);

        if ($totalPaid >= $netAmount) {
            $studentFee->update(['status' => 'paid']);
        } elseif ($totalPaid > 0) {
            $studentFee->update(['status' => 'partially_paid']);
        }

        return response()->json([
            'success' => true,
            'message' => 'Payment recorded successfully.',
            'data' => [
                'payment' => $payment,
                'fee' => $studentFee->fresh()->load(['student.studentClass', 'feeType', 'payments']),
            ],
        ], 201);
    }
}
