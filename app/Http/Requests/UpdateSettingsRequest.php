<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateSettingsRequest extends FormRequest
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
            'idleSeconds' => ['required', 'integer', 'min:30', 'max:600'],
            'defaultLang' => ['required', Rule::in(['ar', 'en'])],
            'languages' => ['required', 'array', 'min:1'],
            'languages.*' => [Rule::in(['ar', 'en'])],
            'showPrices' => ['required', 'boolean'],
            'showQr' => ['required', 'boolean'],
            'layout' => ['required', Rule::in(['auto', 'wide', 'tall'])],
            'privacy' => ['required', 'array'],
            'privacy.ar' => ['required', 'string', 'max:600'],
            'privacy.en' => ['required', 'string', 'max:600'],
        ];
    }
}
