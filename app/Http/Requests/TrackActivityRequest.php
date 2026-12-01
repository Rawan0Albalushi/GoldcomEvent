<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class TrackActivityRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'visitorId' => ['required', 'string', 'regex:/^[A-Za-z0-9_-]{8,64}$/'],
            'type' => ['required', Rule::in(['home', 'journey', 'invest'])],
        ];
    }
}
