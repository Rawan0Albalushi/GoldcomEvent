<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityEvent;
use App\Models\MazeAttempt;
use Illuminate\Http\JsonResponse;

class DashboardController extends Controller
{
    public function show(): JsonResponse
    {
        return response()->json([
            'visitors' => ActivityEvent::query()->where('type', 'home')->distinct()->count('visitor_id'),
            'homeViews' => ActivityEvent::query()->where('type', 'home')->count(),
            'participants' => MazeAttempt::query()->count(),
            'mazeFinished' => MazeAttempt::query()->whereNotNull('finished_at')->count(),
            'mazeWon' => MazeAttempt::query()->where('won', true)->count(),
            'journeyUses' => ActivityEvent::query()->where('type', 'journey')->count(),
            'investUses' => ActivityEvent::query()->where('type', 'invest')->count(),
            'marketingOptIn' => MazeAttempt::query()->where('marketing_opt_in', true)->count(),
        ]);
    }
}
