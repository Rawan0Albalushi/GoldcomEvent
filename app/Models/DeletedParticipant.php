<?php

namespace App\Models;

use Database\Factories\DeletedParticipantFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $maze_attempt_id
 * @property string $name
 * @property string $phone
 * @property string $phone_normalized
 * @property bool $marketing_opt_in
 * @property int $seed
 * @property int $cols
 * @property int $rows
 * @property int $time_limit_seconds
 * @property Carbon $started_at
 * @property int $started_unix_ms
 * @property Carbon|null $finished_at
 * @property int|null $steps
 * @property int|null $time_ms
 * @property bool|null $won
 * @property int|null $rank
 * @property int|null $deleted_by
 * @property Carbon|null $created_at
 */
#[Fillable([
    'maze_attempt_id',
    'name',
    'phone',
    'phone_normalized',
    'marketing_opt_in',
    'seed',
    'cols',
    'rows',
    'time_limit_seconds',
    'started_at',
    'started_unix_ms',
    'finished_at',
    'steps',
    'time_ms',
    'won',
    'rank',
    'deleted_by',
])]
class DeletedParticipant extends Model
{
    /** @use HasFactory<DeletedParticipantFactory> */
    use HasFactory;

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'marketing_opt_in' => 'boolean',
            'started_at' => 'datetime',
            'finished_at' => 'datetime',
            'won' => 'boolean',
        ];
    }

    public static function archive(MazeAttempt $attempt, ?int $deletedBy): self
    {
        $rank = $attempt->won ? (MazeAttempt::ranksById()[$attempt->id] ?? null) : null;

        return self::query()->create([
            'maze_attempt_id' => $attempt->id,
            'name' => $attempt->name,
            'phone' => $attempt->phone,
            'phone_normalized' => $attempt->phone_normalized,
            'marketing_opt_in' => $attempt->marketing_opt_in,
            'seed' => $attempt->seed,
            'cols' => $attempt->cols,
            'rows' => $attempt->rows,
            'time_limit_seconds' => $attempt->time_limit_seconds,
            'started_at' => $attempt->started_at,
            'started_unix_ms' => $attempt->started_unix_ms,
            'finished_at' => $attempt->finished_at,
            'steps' => $attempt->steps,
            'time_ms' => $attempt->time_ms,
            'won' => $attempt->won,
            'rank' => $rank,
            'deleted_by' => $deletedBy,
        ]);
    }
}
