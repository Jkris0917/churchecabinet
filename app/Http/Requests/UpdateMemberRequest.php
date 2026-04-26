<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateMemberRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            // fname uniqueness is intentionally removed here.
            // Duplicate detection is handled by checkDuplicate() in the controller,
            // which is status-aware (Dedication vs Baptism) and cannot be expressed
            // with a simple Rule::unique constraint.
            'fname'     => 'required|string|max:255',
            'mname'     => 'nullable|string|max:255',
            'lname'     => 'required|string|max:255',
            'suffix'    => 'nullable|string|max:255',
            'bday'      => 'required|date',
            'gender'    => 'nullable|string|max:255',
            'location'  => 'nullable|string|max:255',
            'mother'    => 'required|string|max:255',
            'father'    => 'required|string|max:255',
            'status_id' => 'required|exists:statuses,id',
            'joined'    => 'required|date',
        ];
    }
}
