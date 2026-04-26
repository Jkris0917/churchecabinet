<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    public function share(Request $request): array
    {
        return [
            ...parent::share($request),
            'auth' => [
                'user' => $request->user() ? [
                    ...$request->user()->toArray(),
                    'full_name'      => $request->user()->full_name,
                    'role'           => $request->user()->getRoleNames()->first(),
                    'notifications'  => $request->user()->unreadNotifications()
                        ->latest()
                        ->take(10)
                        ->get()
                        ->map(fn($n) => [
                            'id'         => $n->id,
                            'data'       => $n->data,
                            'created_at' => $n->created_at->diffForHumans(),
                        ]),
                    'unread_count'   => $request->user()->unreadNotifications()->count(),
                ] : null,
            ],
        ];
    }
}
