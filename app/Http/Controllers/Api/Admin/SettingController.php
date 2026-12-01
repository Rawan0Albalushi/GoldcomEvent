<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\UpdateSettingsRequest;
use App\Services\KioskConfig;
use Illuminate\Http\JsonResponse;

class SettingController extends Controller
{
    public function show(KioskConfig $config): JsonResponse
    {
        return response()->json([
            'settings' => $config->settings(),
        ]);
    }

    public function update(UpdateSettingsRequest $request, KioskConfig $config): JsonResponse
    {
        $languages = array_values(array_unique($request->input('languages', [])));

        if (! in_array($request->string('defaultLang')->toString(), $languages, true)) {
            $languages[] = $request->string('defaultLang')->toString();
        }

        return response()->json([
            'settings' => $config->put('settings', [
                'idleSeconds' => $request->integer('idleSeconds'),
                'defaultLang' => $request->string('defaultLang')->toString(),
                'languages' => $languages,
                'showPrices' => $request->boolean('showPrices'),
                'showQr' => $request->boolean('showQr'),
                'layout' => $request->string('layout')->toString(),
                'privacy' => [
                    'ar' => $request->string('privacy.ar')->toString(),
                    'en' => $request->string('privacy.en')->toString(),
                ],
            ]),
        ]);
    }
}
