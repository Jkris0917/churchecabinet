<?php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    public function poll(Request $request): JsonResponse
    {
        $user = $request->user();

        return response()->json([
            'notifications' => $user->unreadNotifications()
                ->latest()
                ->take(10)
                ->get()
                ->map(fn($n) => [
                    'id'         => $n->id,
                    'data'       => $n->data,
                    'created_at' => $n->created_at->diffForHumans(),
                ]),
            'unread_count' => $user->unreadNotifications()->count(),
        ]);
    }
}
