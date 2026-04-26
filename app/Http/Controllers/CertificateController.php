<?php

namespace App\Http\Controllers;

use App\Models\Certificate;
use Illuminate\Http\Request;

class CertificateController extends Controller
{
    public function store(Request $request)
    {
        $data = $request->validate([
            'member_id'       => 'nullable|exists:members,id',
            'type'            => 'required|in:dedication,baptismal',
            'child_name'      => 'required|string|max:255',
            'born_at'         => 'nullable|string|max:255',
            'born_on'         => 'nullable|string|max:255',
            'father'          => 'nullable|string|max:255',
            'mother'          => 'nullable|string|max:255',
            'held_at'         => 'nullable|string|max:255',
            'congregation'    => 'nullable|string|max:255',
            'day'             => 'nullable|string|max:10',
            'month'           => 'nullable|string|max:20',
            'year'            => 'nullable|string|max:10',
            'witnesses'       => 'nullable|array',
            'witnesses.*'     => 'nullable|string|max:255',
            'officiant_name'  => 'nullable|string|max:255',
            'officiant_title' => 'nullable|string|max:255',
        ]);

        if (isset($data['witnesses'])) {
            $data['witnesses'] = array_values(
                array_filter($data['witnesses'], fn($w) => filled($w))
            );
        }

        Certificate::updateOrCreate(
            [
                'member_id' => $data['member_id'],
                'type'      => $data['type'],
            ],
            $data
        );

        return back()->with('success', 'Certificate saved successfully.');
    }
}
