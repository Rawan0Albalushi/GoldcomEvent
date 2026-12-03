<?php

namespace App\Http\Resources;

use App\Models\DeletedParticipant;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin DeletedParticipant */
class DeletedParticipantResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'attemptId' => $this->maze_attempt_id,
            'name' => $this->name,
            'phone' => $this->phone,
            'marketing' => $this->marketing_opt_in,
            'startedAt' => $this->started_at?->toIso8601String(),
            'finishedAt' => $this->finished_at?->toIso8601String(),
            'steps' => $this->steps,
            'timeMs' => $this->time_ms,
            'won' => $this->won,
            'rank' => $this->rank,
            'deletedAt' => $this->created_at?->toIso8601String(),
        ];
    }
}
