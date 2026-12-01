<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class UpdateContentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'about' => ['required', 'array'],
            'about.ar' => ['required', 'string', 'max:600'],
            'about.en' => ['required', 'string', 'max:600'],
            'appUrl' => ['required', 'url', 'max:300'],
            'iosUrl' => ['nullable', 'url', 'max:300'],
            'androidUrl' => ['nullable', 'url', 'max:300'],
        ];
    }
}
