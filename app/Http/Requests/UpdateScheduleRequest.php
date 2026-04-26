<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Carbon\Carbon;

class UpdateScheduleRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'category_id' => ['required', 'exists:categories,id'],
            'name'        => ['required', 'string', 'max:255'],
            'start'       => ['required', 'date'],
            'end'         => ['required', 'date', 'after:start'],
            'description' => ['required', 'string'],
        ];
    }

    /**
     * Convert ISO 8601 datetime strings (from JS) to MySQL-compatible format.
     */
    protected function prepareForValidation(): void
    {
        $this->merge([
            'start' => $this->start ? Carbon::parse($this->start)->format('Y-m-d H:i:s') : null,
            'end'   => $this->end   ? Carbon::parse($this->end)->format('Y-m-d H:i:s') : null,
        ]);
    }
}
