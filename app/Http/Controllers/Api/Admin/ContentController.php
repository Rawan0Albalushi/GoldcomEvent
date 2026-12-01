<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\UpdateContentRequest;
use App\Services\KioskConfig;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class ContentController extends Controller
{
    public function update(UpdateContentRequest $request, KioskConfig $config): JsonResponse
    {
        $current = $config->content();

        return response()->json([
            'content' => $config->put('content', [
                'about' => [
                    'ar' => $request->string('about.ar')->toString(),
                    'en' => $request->string('about.en')->toString(),
                ],
                'appUrl' => $request->string('appUrl')->toString(),
                'iosUrl' => $request->string('iosUrl')->toString(),
                'androidUrl' => $request->string('androidUrl')->toString(),
                'logoUrl' => $current['logoUrl'] ?? '/brand/logo/goldcom-wordmark.png',
            ]),
        ]);
    }

    public function storeLogo(Request $request, KioskConfig $config): JsonResponse
    {
        $request->validate([
            'logo' => ['required', 'image', 'mimes:jpeg,png,webp', 'max:2048'],
        ]);

        $extension = $request->file('logo')?->extension() ?: 'png';

        foreach (Storage::disk('public')->files('kiosk') as $file) {
            if (str_starts_with(basename($file), 'logo.')) {
                Storage::disk('public')->delete($file);
            }
        }

        $request->file('logo')?->storeAs('kiosk', 'logo.'.$extension, 'public');
        $current = $config->content();
        $current['logoUrl'] = '/api/media/logo?v='.time();

        return response()->json([
            'content' => $config->put('content', $current),
        ]);
    }

    public function showLogo(): BinaryFileResponse
    {
        $logo = null;

        foreach (Storage::disk('public')->files('kiosk') as $file) {
            if (str_starts_with(basename($file), 'logo.')) {
                $logo = $file;
                break;
            }
        }

        abort_if($logo === null, 404);

        return response()->file(Storage::disk('public')->path($logo));
    }
}
