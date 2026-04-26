<?php

namespace App\Http\Requests;

use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ProfileUpdateRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'avatar'      => ['nullable', 'image', 'mimes:jpg,jpeg,png,gif,webp', 'max:2048'],
            'first_name'  => ['required', 'string', 'max:255'],
            'middle_name' => ['nullable', 'string', 'max:255'],
            'last_name'   => ['required', 'string', 'max:255'],
            'suffix'      => ['nullable', 'string', 'max:50'],
            'extension'   => ['nullable', 'string', 'max:50'],
            'username'    => [
                'required',
                'string',
                'max:255',
                'alpha_num:ascii',
                Rule::unique(User::class)->ignore($this->user()->id),
            ],
            'email'       => [
                'required',
                'string',
                'lowercase',
                'email',
                'max:255',
                Rule::unique(User::class)->ignore($this->user()->id),
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'username.alpha_num' => 'Username may only contain letters and numbers.',
            'avatar.max'         => 'Avatar must be smaller than 2MB.',
        ];
    }
}
