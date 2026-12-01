<?php

namespace App\Services;

use App\Models\Setting;

class KioskConfig
{
    /**
     * @return array<string, mixed>
     */
    public function content(): array
    {
        return $this->section('content', $this->contentDefaults());
    }

    /**
     * @return array<string, mixed>
     */
    public function settings(): array
    {
        $settings = $this->section('settings', $this->settingsDefaults());
        $languages = array_values(array_intersect(
            is_array($settings['languages'] ?? null) ? $settings['languages'] : [],
            ['ar', 'en'],
        ));

        if ($languages === []) {
            $languages = ['ar', 'en'];
        }

        $settings['languages'] = $languages;

        if (! in_array($settings['defaultLang'] ?? '', $languages, true)) {
            $settings['defaultLang'] = $languages[0];
        }

        if (! in_array($settings['layout'] ?? '', ['auto', 'wide', 'tall'], true)) {
            $settings['layout'] = 'auto';
        }

        $settings['idleSeconds'] = max(30, min(600, (int) ($settings['idleSeconds'] ?? 90)));

        return $settings;
    }

    /**
     * @return array{cols: int, rows: int, timeLimitSeconds: int}
     */
    public function maze(): array
    {
        /** @var array{cols: int, rows: int, timeLimitSeconds: int} $maze */
        $maze = $this->section('maze', $this->mazeDefaults());
        $maze['cols'] = max(8, min(20, (int) $maze['cols']));
        $maze['rows'] = max(8, min(20, (int) $maze['rows']));
        $maze['timeLimitSeconds'] = max(45, min(600, (int) $maze['timeLimitSeconds']));

        return $maze;
    }

    /**
     * @param  array<string, mixed>  $value
     * @return array<string, mixed>
     */
    public function put(string $key, array $value): array
    {
        Setting::query()->updateOrCreate(
            ['key' => $key],
            ['value' => $value],
        );

        return match ($key) {
            'content' => $this->content(),
            'settings' => $this->settings(),
            'maze' => $this->maze(),
            default => $value,
        };
    }

    /**
     * @return array<string, mixed>
     */
    public function contentDefaults(): array
    {
        return [
            'about' => [
                'ar' => 'جولدكم منصة عُمانية لشراء الذهب وامتلاكه بالجرام، بأسعار مباشرة من السوق.',
                'en' => 'Goldcom is an Omani platform for buying and owning gold by the gram, with live market prices.',
            ],
            'appUrl' => 'https://goldcom.om',
            'iosUrl' => 'https://apps.apple.com/us/app/%D8%AC%D9%88%D9%84%D8%AF%D9%83%D9%85/id6793233892',
            'androidUrl' => 'https://play.google.com/store/apps/details?id=om.goldcom.app',
            'logoUrl' => '/brand/logo/goldcom-wordmark.png',
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public function settingsDefaults(): array
    {
        return [
            'idleSeconds' => 90,
            'defaultLang' => 'ar',
            'languages' => ['ar', 'en'],
            'showPrices' => true,
            'showQr' => true,
            'layout' => 'auto',
            'privacy' => [
                'ar' => 'الاسم ورقم الهاتف يُحفظان لتسجيل محاولة واحدة في المتاهة ومنع تكرار اللعب. الموافقة على التواصل التسويقي اختيارية.',
                'en' => 'Your name and phone number are stored so each number can play the maze once. Marketing contact is optional.',
            ],
        ];
    }

    /**
     * @return array{cols: int, rows: int, timeLimitSeconds: int}
     */
    public function mazeDefaults(): array
    {
        return [
            'cols' => 12,
            'rows' => 12,
            'timeLimitSeconds' => 180,
        ];
    }

    /**
     * @param  array<string, mixed>  $defaults
     * @return array<string, mixed>
     */
    private function section(string $key, array $defaults): array
    {
        $stored = Setting::query()->find($key)?->value;

        if (! is_array($stored)) {
            return $defaults;
        }

        $merged = array_replace($defaults, $stored);

        foreach (['about', 'privacy'] as $nested) {
            if (isset($defaults[$nested], $stored[$nested]) && is_array($defaults[$nested]) && is_array($stored[$nested])) {
                $merged[$nested] = array_replace($defaults[$nested], $stored[$nested]);
            }
        }

        return $merged;
    }
}
