<?php

namespace App\Models;

use Database\Factories\MazeAttemptFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Carbon;

/**
 * @property int $id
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
 */
#[Fillable([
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
])]
class MazeAttempt extends Model
{
    /** @use HasFactory<MazeAttemptFactory> */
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

    public static function normalizePhone(string $phone): string
    {
        $digits = preg_replace('/\D+/', '', $phone) ?? '';

        if (str_starts_with($digits, '00968') && strlen($digits) > 5) {
            $digits = substr($digits, 5);
        } elseif (str_starts_with($digits, '968') && strlen($digits) > 8) {
            $digits = substr($digits, 3);
        }

        return $digits;
    }

    /**
     * @return array<int, int>
     */
    public static function ranksById(): array
    {
        $ranks = [];

        $ids = self::query()
            ->where('won', true)
            ->orderBy('time_ms')
            ->orderBy('steps')
            ->orderBy('id')
            ->pluck('id');

        foreach ($ids as $index => $id) {
            $ranks[(int) $id] = $index + 1;
        }

        return $ranks;
    }
}
