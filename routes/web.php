<?php

use Illuminate\Support\Facades\Route;

require __DIR__.'/kiosk.php';

Route::get('/{any?}', function () {
    return response()->file(public_path('index.html'));
})->where('any', '^(?!api).*$');
