<?php

use App\Http\Controllers\Api\Admin\AdminUserController;
use App\Http\Controllers\Api\Admin\ContentController;
use App\Http\Controllers\Api\Admin\DashboardController;
use App\Http\Controllers\Api\Admin\GameController;
use App\Http\Controllers\Api\Admin\ParticipantController;
use App\Http\Controllers\Api\Admin\PriceController;
use App\Http\Controllers\Api\Admin\SessionController;
use App\Http\Controllers\Api\Admin\SettingController;
use App\Http\Controllers\Api\KioskController;
use Illuminate\Support\Facades\Route;

Route::prefix('api')->group(function () {
    Route::get('/bootstrap', [KioskController::class, 'bootstrap']);
    Route::get('/prices', [KioskController::class, 'prices']);
    Route::get('/prices/monthly', [KioskController::class, 'monthly']);
    Route::post('/activity', [KioskController::class, 'track'])->middleware('throttle:60,1');
    Route::post('/maze/start', [KioskController::class, 'start'])->middleware('throttle:30,1');
    Route::post('/maze/{attempt}/finish', [KioskController::class, 'finish']);
    Route::get('/maze/leaderboard', [KioskController::class, 'leaderboard']);
    Route::get('/media/logo', [ContentController::class, 'showLogo']);

    Route::post('/admin/login', [SessionController::class, 'store'])->middleware('throttle:8,1');

    Route::middleware('auth')->prefix('admin')->group(function () {
        Route::post('/logout', [SessionController::class, 'destroy']);
        Route::get('/me', [SessionController::class, 'me']);
        Route::get('/stats', [DashboardController::class, 'show']);
        Route::get('/participants', [ParticipantController::class, 'index']);
        Route::get('/participants/history', [ParticipantController::class, 'history']);
        Route::get('/participants/export', [ParticipantController::class, 'export']);
        Route::delete('/participants/{attempt}', [ParticipantController::class, 'destroy']);
        Route::get('/game', [GameController::class, 'show']);
        Route::put('/game', [GameController::class, 'update']);
        Route::get('/prices', [PriceController::class, 'index']);
        Route::post('/prices/months', [PriceController::class, 'store']);
        Route::delete('/prices/months/{month}', [PriceController::class, 'destroy']);
        Route::put('/content', [ContentController::class, 'update']);
        Route::post('/content/logo', [ContentController::class, 'storeLogo']);
        Route::get('/settings', [SettingController::class, 'show']);
        Route::put('/settings', [SettingController::class, 'update']);
        Route::get('/users', [AdminUserController::class, 'index']);
        Route::post('/users', [AdminUserController::class, 'store']);
        Route::put('/users/{user}', [AdminUserController::class, 'update']);
        Route::delete('/users/{user}', [AdminUserController::class, 'destroy']);
    });
});
