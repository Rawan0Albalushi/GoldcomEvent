<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class StorePriceMonthRequest extends FormRequest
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
            'year' => ['required', 'integer', 'min:2000', 'max:'.now()->year],
            'month' => ['required', 'integer', 'min:1', 'max:12'],
            'ask' => ['required', 'numeric', 'gt:0', 'max:100000'],
            'source' => ['required', 'string', 'max:120'],
        ];
    }
}
