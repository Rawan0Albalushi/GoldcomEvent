<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\UpdateGameRequest;
use App\Http\Resources\MazeAttemptResource;
use App\Models\MazeAttempt;
use App\Services\KioskConfig;
use Illuminate\Http\JsonResponse;

class GameController extends Controller
{
    public function show(KioskConfig $config): JsonResponse
    {
        $ranks = MazeAttempt::ranksById();
        $ids = array_slice(array_keys($ranks), 0, 20);
        $attempts = MazeAttempt::query()
            ->whereIn('id', $ids)
            ->get()
            ->sortBy(fn (MazeAttempt $attempt): int => $ranks[$attempt->id] ?? PHP_INT_MAX)
            ->values();

        $attempts->each(function (MazeAttempt $attempt) use ($ranks): void {
            $attempt->setAttribute('rank', $ranks[$attempt->id] ?? null);
        });

        return response()->json([
            'maze' => $config->maze(),
            'attemptsPerPhone' => 1,
            'leaderboard' => MazeAttemptResource::collection($attempts)->resolve(),
        ]);
    }

    public function update(UpdateGameRequest $request, KioskConfig $config): JsonResponse
    {
        return response()->json([
            'maze' => $config->put('maze', [
                'cols' => $request->integer('cols'),
                'rows' => $request->integer('rows'),
                'timeLimitSeconds' => $request->integer('timeLimitSeconds'),
            ]),
            'attemptsPerPhone' => 1,
        ]);
    }
}
