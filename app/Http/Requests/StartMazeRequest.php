<?php

namespace App\Http\Requests;

use App\Models\MazeAttempt;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class StartMazeRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'name' => trim((string) $this->input('name')),
            'phone' => MazeAttempt::normalizePhone((string) $this->input('phone')),
            'marketing' => $this->boolean('marketing'),
        ]);
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'min:2', 'max:80'],
            'phone' => ['required', 'regex:/'.MazeAttempt::OMAN_NATIONAL_NUMBER.'/'],
            'marketing' => ['required', 'boolean'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'name.required' => 'name_required',
            'name.min' => 'name_required',
            'phone.required' => 'phone_required',
            'phone.regex' => 'phone_invalid',
        ];
    }
}
