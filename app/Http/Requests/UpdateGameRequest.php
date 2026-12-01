<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class UpdateGameRequest extends FormRequest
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
            'cols' => ['required', 'integer', 'min:8', 'max:20'],
            'rows' => ['required', 'integer', 'min:8', 'max:20'],
            'timeLimitSeconds' => ['required', 'integer', 'min:45', 'max:600'],
        ];
    }
}
