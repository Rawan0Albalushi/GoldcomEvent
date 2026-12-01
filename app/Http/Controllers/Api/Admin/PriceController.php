<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\StorePriceMonthRequest;
use App\Models\GoldPriceMonth;
use App\Models\PriceQuote;
use App\Services\GoldPriceService;
use Carbon\CarbonImmutable;
use Illuminate\Http\JsonResponse;
use Illuminate\Validation\ValidationException;

class PriceController extends Controller
{
    public function index(GoldPriceService $prices): JsonResponse
    {
        return response()->json([
            'live' => $prices->spot(),
            'quotes' => PriceQuote::query()->latest('id')->limit(30)->get()->map(fn (PriceQuote $quote): array => [
                'id' => $quote->id,
                'source' => $quote->source,
                'currency' => $quote->currency,
                'quotedAt' => $quote->quoted_at?->toIso8601String(),
                'ask' => $quote->payload['ask'] ?? null,
                'label' => $quote->payload['label'] ?? null,
            ]),
            'months' => GoldPriceMonth::query()
                ->orderByDesc('year')
                ->orderByDesc('month')
                ->limit(36)
                ->get()
                ->map(fn (GoldPriceMonth $month): array => [
                    'id' => $month->id,
                    'year' => $month->year,
                    'month' => $month->month,
                    'ask' => (float) $month->ask,
                    'bid' => $month->bid === null ? null : (float) $month->bid,
                    'source' => $month->source,
                    'manual' => $month->manual,
                ]),
        ]);
    }

    public function store(StorePriceMonthRequest $request): JsonResponse
    {
        $year = $request->integer('year');
        $month = $request->integer('month');
        $now = CarbonImmutable::now('Asia/Muscat');

        if ($year > $now->year || ($year === $now->year && $month > $now->month)) {
            throw ValidationException::withMessages([
                'month' => 'future_month',
            ]);
        }

        $row = GoldPriceMonth::query()->updateOrCreate(
            ['year' => $year, 'month' => $month],
            [
                'ask' => $request->input('ask'),
                'bid' => null,
                'source' => $request->string('source')->toString(),
                'manual' => true,
            ],
        );

        return response()->json([
            'month' => [
                'id' => $row->id,
                'year' => $row->year,
                'month' => $row->month,
                'ask' => (float) $row->ask,
                'source' => $row->source,
                'manual' => true,
            ],
        ], 201);
    }

    public function destroy(GoldPriceMonth $month): JsonResponse
    {
        if (! $month->manual) {
            throw ValidationException::withMessages([
                'month' => 'not_manual',
            ]);
        }

        $month->delete();

        return response()->json(['ok' => true]);
    }
}
