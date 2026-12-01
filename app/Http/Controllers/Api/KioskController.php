<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\FinishMazeRequest;
use App\Http\Requests\StartMazeRequest;
use App\Http\Requests\TrackActivityRequest;
use App\Http\Resources\MazeAttemptResource;
use App\Models\ActivityEvent;
use App\Models\MazeAttempt;
use App\Services\GoldPriceService;
use App\Services\KioskConfig;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\DB;

class KioskController extends Controller
{
    public function bootstrap(KioskConfig $config, GoldPriceService $prices): JsonResponse
    {
        return response()->json([
            'content' => $config->content(),
            'settings' => $config->settings(),
            'maze' => $config->maze(),
            'prices' => $prices->spot(),
        ]);
    }

    public function prices(GoldPriceService $prices): JsonResponse
    {
        $spot = $prices->spot();

        if ($spot === null) {
            return response()->json(['code' => 'prices_unavailable'], 503);
        }

        return response()->json($spot);
    }

    public function monthly(Request $request, GoldPriceService $prices): JsonResponse
    {
        $data = $request->validate([
            'from' => ['required', 'date_format:Y-m'],
        ]);

        $series = $prices->monthly($data['from']);

        if ($series['months'] === [] && $series['now'] === null) {
            return response()->json(['code' => 'prices_unavailable'], 503);
        }

        return response()->json($series);
    }

    public function track(TrackActivityRequest $request): JsonResponse
    {
        $visitorId = $request->string('visitorId')->toString();
        $type = $request->string('type')->toString();

        $recent = ActivityEvent::query()
            ->where('visitor_id', $visitorId)
            ->where('type', $type)
            ->where('created_at', '>=', now()->subSeconds(10))
            ->exists();

        if (! $recent) {
            ActivityEvent::query()->create([
                'visitor_id' => $visitorId,
                'type' => $type,
            ]);
        }

        return response()->json(['ok' => true]);
    }

    public function start(StartMazeRequest $request, KioskConfig $config): JsonResponse
    {
        $phone = $request->string('phone')->toString();
        $existing = MazeAttempt::query()->where('phone_normalized', $phone)->first();

        if ($existing !== null) {
            return $this->alreadyPlayed($existing);
        }

        $maze = $config->maze();

        try {
            $attempt = MazeAttempt::query()->create([
                'name' => $request->string('name')->toString(),
                'phone' => $phone,
                'phone_normalized' => $phone,
                'marketing_opt_in' => $request->boolean('marketing'),
                'seed' => random_int(1, 2147483646),
                'cols' => $maze['cols'],
                'rows' => $maze['rows'],
                'time_limit_seconds' => $maze['timeLimitSeconds'],
                'started_at' => now(),
                'started_unix_ms' => (int) round(microtime(true) * 1000),
            ]);
        } catch (UniqueConstraintViolationException) {
            $existing = MazeAttempt::query()->where('phone_normalized', $phone)->firstOrFail();

            return $this->alreadyPlayed($existing);
        }

        return response()->json([
            'attempt' => [
                'id' => $attempt->id,
                'seed' => $attempt->seed,
                'cols' => $attempt->cols,
                'rows' => $attempt->rows,
                'timeLimitSeconds' => $attempt->time_limit_seconds,
                'startedAt' => $attempt->started_at?->toIso8601String(),
                'startedUnixMs' => $attempt->started_unix_ms,
            ],
        ], 201);
    }

    public function finish(FinishMazeRequest $request, MazeAttempt $attempt): JsonResponse
    {
        $attempt = DB::transaction(function () use ($request, $attempt): MazeAttempt {
            $locked = MazeAttempt::query()->whereKey($attempt->id)->lockForUpdate()->firstOrFail();

            if ($locked->finished_at !== null) {
                return $locked;
            }

            $elapsed = max(0, (int) round(microtime(true) * 1000) - $locked->started_unix_ms);
            $limit = $locked->time_limit_seconds * 1000;
            $won = $request->boolean('won') && $elapsed <= ($limit + 3000);

            $locked->fill([
                'finished_at' => now(),
                'steps' => min($request->integer('steps'), $locked->cols * $locked->rows * 40),
                'time_ms' => min($elapsed, $limit),
                'won' => $won,
            ])->save();

            return $locked;
        });

        $this->applyRank($attempt);

        return response()->json([
            'attempt' => new MazeAttemptResource($attempt),
            'totalWinners' => MazeAttempt::query()->where('won', true)->count(),
        ]);
    }

    public function leaderboard(): AnonymousResourceCollection
    {
        $ranks = MazeAttempt::ranksById();
        $ids = array_slice(array_keys($ranks), 0, 12);
        $attempts = MazeAttempt::query()
            ->whereIn('id', $ids)
            ->get()
            ->sortBy(fn (MazeAttempt $attempt): int => $ranks[$attempt->id] ?? PHP_INT_MAX)
            ->values();

        $attempts->each(function (MazeAttempt $attempt) use ($ranks): void {
            $attempt->setAttribute('rank', $ranks[$attempt->id] ?? null);
        });

        return MazeAttemptResource::collection($attempts);
    }

    private function alreadyPlayed(MazeAttempt $attempt): JsonResponse
    {
        $this->applyRank($attempt);

        return response()->json([
            'code' => 'already_played',
            'attempt' => new MazeAttemptResource($attempt),
        ], 409);
    }

    private function applyRank(MazeAttempt $attempt): void
    {
        $rank = $attempt->won ? (MazeAttempt::ranksById()[$attempt->id] ?? null) : null;
        $attempt->setAttribute('rank', $rank);
    }
}
