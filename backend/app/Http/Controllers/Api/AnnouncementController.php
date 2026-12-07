<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Announcement;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;

class AnnouncementController extends Controller
{
    public function index(): JsonResponse
    {
        $announcements = Announcement::orderByDesc('is_pinned')
            ->latest('published_at')
            ->latest()
            ->get();

        return response()->json([
            'success' => true,
            'message' => 'Announcements retrieved successfully.',
            'data' => $announcements,
        ], 200);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'title_kh' => 'nullable|string|max:255',
            'content' => 'required|string',
            'content_kh' => 'nullable|string',
            'type' => ['sometimes', Rule::in(['general', 'academic', 'exam', 'event', 'holiday', 'urgent'])],
            'target_audience' => ['sometimes', Rule::in(['all', 'students', 'teachers', 'staff'])],
            'published_at' => 'nullable|date',
            'expires_at' => 'nullable|date',
            'is_published' => 'sometimes|boolean',
            'is_pinned' => 'sometimes|boolean',
        ]);

        $validated['type'] = $validated['type'] ?? 'general';
        $validated['target_audience'] = $validated['target_audience'] ?? 'all';
        $validated['is_published'] = $validated['is_published'] ?? true;
        $validated['published_at'] = $validated['published_at'] ?? ($validated['is_published'] ? now() : null);

        if (!isset($validated['created_by'])) {
            $user = $request->user() ?? User::first() ?? User::create([
                'name' => 'UMS Admin',
                'email' => 'admin@university.edu.kh',
                'password' => Hash::make('password123'),
            ]);
            $validated['created_by'] = $user->id;
        }

        $announcement = Announcement::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Announcement created successfully.',
            'data' => $announcement,
        ], 201);
    }

    public function show(Announcement $announcement): JsonResponse
    {
        return response()->json([
            'success' => true,
            'message' => 'Announcement retrieved successfully.',
            'data' => $announcement,
        ], 200);
    }

    public function update(Request $request, Announcement $announcement): JsonResponse
    {
        $validated = $request->validate([
            'title' => 'sometimes|required|string|max:255',
            'title_kh' => 'sometimes|nullable|string|max:255',
            'content' => 'sometimes|required|string',
            'content_kh' => 'sometimes|nullable|string',
            'type' => ['sometimes', Rule::in(['general', 'academic', 'exam', 'event', 'holiday', 'urgent'])],
            'target_audience' => ['sometimes', Rule::in(['all', 'students', 'teachers', 'staff'])],
            'published_at' => 'sometimes|nullable|date',
            'expires_at' => 'sometimes|nullable|date',
            'is_published' => 'sometimes|boolean',
            'is_pinned' => 'sometimes|boolean',
        ]);

        $announcement->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Announcement updated successfully.',
            'data' => $announcement->fresh(),
        ], 200);
    }

    public function destroy(Announcement $announcement): JsonResponse
    {
        $announcement->delete();

        return response()->json([
            'success' => true,
            'message' => 'Announcement deleted successfully.',
        ], 200);
    }
}
