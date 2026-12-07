<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Setting;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SettingController extends Controller
{
    public function index(): JsonResponse
    {
        $settings = Setting::orderBy('group')->orderBy('key')->get();

        $keyed = $settings->pluck('value', 'key');

        return response()->json([
            'success' => true,
            'message' => 'Settings retrieved successfully.',
            'data' => [
                'items' => $settings,
                'values' => $keyed,
            ],
        ], 200);
    }

    public function update(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'settings' => 'required|array|min:1',
            'settings.*.key' => 'required|string|max:150',
            'settings.*.value' => 'nullable|string',
            'settings.*.group' => 'sometimes|string|max:100',
            'settings.*.type' => 'sometimes|string|max:50',
            'settings.*.description' => 'sometimes|nullable|string|max:255',
            'settings.*.is_public' => 'sometimes|boolean',
        ]);

        foreach ($validated['settings'] as $item) {
            Setting::updateOrCreate(
                ['key' => $item['key']],
                [
                    'value' => $item['value'] ?? '',
                    'group' => $item['group'] ?? 'general',
                    'type' => $item['type'] ?? 'text',
                    'description' => $item['description'] ?? null,
                    'is_public' => $item['is_public'] ?? true,
                ]
            );
        }

        $settings = Setting::orderBy('group')->orderBy('key')->get();

        return response()->json([
            'success' => true,
            'message' => 'Settings updated successfully.',
            'data' => [
                'items' => $settings,
                'values' => $settings->pluck('value', 'key'),
            ],
        ], 200);
    }
}
