<?php

namespace App\Services;

use App\Models\GoldPriceMonth;
use App\Models\PriceQuote;
use Carbon\CarbonImmutable;
use Illuminate\Http\Client\Pool;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Throwable;

class GoldPriceService
{
    private const HISTORY_SOURCE = 'Goldcom /prices/history';

    /**
     * @return array<string, mixed>|null
     */
    public function spot(): ?array
    {
        $cached = Cache::get('kiosk.gold.spot');

        if (is_array($cached)) {
            return $cached;
        }

        $spot = $this->fetchSpot();

        if ($spot !== null) {
            Cache::put('kiosk.gold.spot', $spot, 45);
            $this->rememberQuote($spot);
            $this->syncCurrentMonth($spot);
        }

        return $spot;
    }

    /**
     * @return array<string, mixed>
     */
    public function monthly(string $from): array
    {
        $spot = $this->spot();
        $now = CarbonImmutable::now('Asia/Muscat')->startOfMonth();
        $earliest = $now->subYears(15)->startOfYear();
        $requested = CarbonImmutable::createFromFormat('!Y-m', $from, 'Asia/Muscat');

        if ($requested === false) {
            $requested = $earliest;
        }

        $requested = $requested->startOfMonth();
        $clamped = false;

        if ($requested->lessThan($earliest)) {
            $requested = $earliest;
            $clamped = true;
        }

        if ($requested->greaterThan($now)) {
            $requested = $now;
            $clamped = true;
        }

        try {
            $this->fillMissingYears((int) $requested->year, (int) $now->year);
        } catch (Throwable $exception) {
            Log::warning('Gold history sync failed', ['message' => $exception->getMessage()]);
        }

        $rows = GoldPriceMonth::query()
            ->where('year', '>=', $requested->year)
            ->orderBy('year')
            ->orderBy('month')
            ->get()
            ->keyBy(fn (GoldPriceMonth $row): string => sprintf('%d-%02d', $row->year, $row->month));

        $spotAsk = isset($spot['ask']) ? (float) $spot['ask'] : null;
        $last = null;
        $months = [];

        for ($cursor = $requested; $cursor->lessThanOrEqualTo($now); $cursor = $cursor->addMonth()) {
            $key = sprintf('%d-%02d', $cursor->year, $cursor->month);
            $row = $rows->get($key);
            $estimated = false;

            if ($row !== null) {
                $ask = (float) $row->ask;
                $last = $ask;
            } elseif ($last !== null) {
                $ask = $last;
                $estimated = true;
            } elseif ($spotAsk !== null) {
                $ask = $spotAsk;
                $estimated = true;
            } else {
                continue;
            }

            if ($cursor->equalTo($now) && $spotAsk !== null) {
                $ask = $spotAsk;
                $estimated = false;
            }

            $months[] = [
                'year' => $cursor->year,
                'month' => $cursor->month,
                'ask' => $ask,
                'estimated' => $estimated,
            ];
        }

        return [
            'currency' => 'OMR',
            'clamped' => $clamped,
            'from' => $requested->format('Y-m'),
            'now' => $spot === null ? null : [
                'ask' => (float) $spot['ask'],
                'bid' => (float) $spot['bid'],
                'at' => $spot['timestamp'],
                'source' => $spot['source'],
            ],
            'months' => $months,
        ];
    }

    /**
     * @return array<string, mixed>|null
     */
    private function fetchSpot(): ?array
    {
        try {
            $response = Http::acceptJson()
                ->connectTimeout(3)
                ->timeout(8)
                ->get($this->url('/prices/spot/all'));
        } catch (Throwable $exception) {
            Log::warning('Gold spot request failed', ['message' => $exception->getMessage()]);

            return null;
        }

        if (! $response->successful()) {
            Log::warning('Gold spot request failed', ['status' => $response->status()]);

            return null;
        }

        $payload = $response->json();
        $metals = is_array($payload) ? ($payload['data'] ?? null) : null;

        if (! is_array($metals)) {
            return null;
        }

        $gold = null;

        foreach ($metals as $metal) {
            if (! is_array($metal)) {
                continue;
            }

            $code = strtoupper((string) ($metal['metalCode'] ?? ''));
            $symbol = strtoupper((string) ($metal['symbol'] ?? ''));

            if ($code === 'AU' || $symbol === 'AU' || $symbol === 'XAU') {
                $gold = $metal;
                break;
            }
        }

        if ($gold === null) {
            return null;
        }

        $purities = [];

        foreach ($gold['purities'] ?? [] as $purity) {
            if (! is_array($purity)) {
                continue;
            }

            $ask = $purity['askPricePerGram'] ?? null;
            $bid = $purity['bidPricePerGram'] ?? null;

            if (! is_numeric($ask) || ! is_numeric($bid)) {
                continue;
            }

            $purities[] = [
                'label' => (string) ($purity['label'] ?? ''),
                'fineness' => (float) ($purity['fineness'] ?? 0),
                'bid' => (float) $bid,
                'ask' => (float) $ask,
            ];
        }

        $featured = null;

        foreach ($purities as $purity) {
            if ($purity['label'] === '24K') {
                $featured = $purity;
                break;
            }
        }

        $featured ??= $purities[0] ?? null;

        if ($featured === null) {
            return null;
        }

        return [
            'currency' => 'OMR',
            'source' => (string) ($gold['source'] ?? 'Goldcom'),
            'timestamp' => (string) ($gold['timestamp'] ?? now()->toIso8601String()),
            'ask' => $featured['ask'],
            'bid' => $featured['bid'],
            'label' => $featured['label'],
            'purities' => $purities,
        ];
    }

    /**
     * @param  array<string, mixed>  $spot
     */
    private function rememberQuote(array $spot): void
    {
        $latest = PriceQuote::query()->latest('id')->first();

        if ($latest !== null && $latest->created_at !== null && $latest->created_at->greaterThan(now()->subMinutes(15))) {
            return;
        }

        PriceQuote::query()->create([
            'source' => (string) $spot['source'],
            'currency' => 'OMR',
            'quoted_at' => now(),
            'payload' => $spot,
        ]);

        $keep = PriceQuote::query()->latest('id')->limit(200)->pluck('id');
        PriceQuote::query()->whereNotIn('id', $keep)->delete();
    }

    /**
     * @param  array<string, mixed>  $spot
     */
    private function syncCurrentMonth(array $spot): void
    {
        $now = CarbonImmutable::now('Asia/Muscat');
        $existing = GoldPriceMonth::query()
            ->where('year', $now->year)
            ->where('month', $now->month)
            ->first();

        if ($existing?->manual) {
            return;
        }

        GoldPriceMonth::query()->updateOrCreate(
            ['year' => $now->year, 'month' => $now->month],
            [
                'ask' => $spot['ask'],
                'bid' => $spot['bid'],
                'source' => (string) $spot['source'],
                'manual' => false,
            ],
        );
    }

    private function fillMissingYears(int $fromYear, int $toYear): void
    {
        $halves = [];
        $today = CarbonImmutable::now('Asia/Muscat');

        for ($year = $fromYear; $year <= $toYear; $year++) {
            if (! $this->yearNeedsFetch($year, $today)) {
                continue;
            }

            $halves[] = [$year, 1, $year === $today->year && $today->month <= 6 ? $today : CarbonImmutable::create($year, 6, 30, 0, 0, 0, 'Asia/Muscat')];

            if ($year < $today->year || $today->month > 6) {
                $halves[] = [$year, 2, $year === $today->year ? $today : CarbonImmutable::create($year, 12, 31, 0, 0, 0, 'Asia/Muscat')];
            }
        }

        foreach (array_chunk($halves, 4) as $chunk) {
            $responses = Http::pool(function (Pool $pool) use ($chunk): void {
                foreach ($chunk as [$year, $half, $end]) {
                    $startMonth = $half === 1 ? 1 : 7;
                    $start = CarbonImmutable::create($year, $startMonth, 1, 0, 0, 0, 'Asia/Muscat');
                    $pool->as($year.'-'.$half)
                        ->acceptJson()
                        ->connectTimeout(3)
                        ->timeout(12)
                        ->get($this->url('/prices/history'), [
                            'metalTypeId' => (int) config('services.goldcom.metal_type_id'),
                            'fromDate' => $start->format('Y-m-d\TH:i:s.vP'),
                            'toDate' => $end->format('Y-m-d\TH:i:s.vP'),
                            'granularity' => 5,
                        ]);
                }
            });

            foreach ($responses as $key => $response) {
                $this->storeHistoryResponse((string) $key, $response);
            }
        }
    }

    private function yearNeedsFetch(int $year, CarbonImmutable $today): bool
    {
        $expected = $year === $today->year ? $today->month : 12;
        $count = GoldPriceMonth::query()->where('year', $year)->count();

        if ($count < $expected) {
            return true;
        }

        if ($year !== $today->year) {
            return false;
        }

        $current = GoldPriceMonth::query()
            ->where('year', $year)
            ->where('month', $today->month)
            ->first();

        return $current === null || (! $current->manual && $current->updated_at !== null && $current->updated_at->lt(now()->subHours(6)));
    }

    private function storeHistoryResponse(string $key, mixed $response): void
    {
        if (! $response instanceof Response || ! $response->successful()) {
            Log::warning('Gold history request failed', [
                'key' => $key,
                'status' => $response instanceof Response ? $response->status() : 'error',
            ]);

            return;
        }

        $points = $response->json('data.dataPoints');

        if (! is_array($points)) {
            return;
        }

        usort($points, function (mixed $left, mixed $right): int {
            $leftTime = is_array($left) ? (string) ($left['timestamp'] ?? '') : '';
            $rightTime = is_array($right) ? (string) ($right['timestamp'] ?? '') : '';

            return $leftTime <=> $rightTime;
        });

        $months = [];

        foreach ($points as $point) {
            if (! is_array($point) || ! is_string($point['timestamp'] ?? null) || ! is_numeric($point['askPrice'] ?? null)) {
                continue;
            }

            $at = CarbonImmutable::parse($point['timestamp'])->timezone('Asia/Muscat');
            $months[sprintf('%d-%02d', $at->year, $at->month)] = [
                'year' => $at->year,
                'month' => $at->month,
                'ask' => (float) $point['askPrice'],
                'bid' => is_numeric($point['bidPrice'] ?? null) ? (float) $point['bidPrice'] : null,
            ];
        }

        foreach ($months as $month) {
            $existing = GoldPriceMonth::query()
                ->where('year', $month['year'])
                ->where('month', $month['month'])
                ->first();

            if ($existing?->manual) {
                continue;
            }

            GoldPriceMonth::query()->updateOrCreate(
                ['year' => $month['year'], 'month' => $month['month']],
                [
                    'ask' => $month['ask'],
                    'bid' => $month['bid'],
                    'source' => self::HISTORY_SOURCE,
                    'manual' => false,
                ],
            );
        }
    }

    private function url(string $path): string
    {
        return rtrim((string) config('services.goldcom.base_url'), '/').$path;
    }
}
