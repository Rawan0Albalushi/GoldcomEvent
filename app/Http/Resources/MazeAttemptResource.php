<?php

namespace App\Http\Resources;

use App\Models\MazeAttempt;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin MazeAttempt */
class MazeAttemptResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $payload = [
            'id' => $this->id,
            'name' => $this->name,
            'startedAt' => $this->started_at?->toIso8601String(),
            'finishedAt' => $this->finished_at?->toIso8601String(),
            'steps' => $this->steps,
            'timeMs' => $this->time_ms,
            'won' => $this->won,
            'rank' => $this->rank,
        ];

        if ($request->user() !== null) {
            $payload['phone'] = $this->phone;
            $payload['marketing'] = $this->marketing_opt_in;
        }

        return $payload;
    }
}
