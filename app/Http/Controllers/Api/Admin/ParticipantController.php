<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\DeletedParticipantResource;
use App\Http\Resources\MazeAttemptResource;
use App\Models\DeletedParticipant;
use App\Models\MazeAttempt;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

class ParticipantController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $ranks = MazeAttempt::ranksById();
        $attempts = $this->filtered($request)
            ->latest('id')
            ->paginate(25)
            ->withQueryString();

        $attempts->getCollection()->each(function (MazeAttempt $attempt) use ($ranks): void {
            $attempt->setAttribute('rank', $attempt->won ? ($ranks[$attempt->id] ?? null) : null);
        });

        return MazeAttemptResource::collection($attempts)->additional([
            'summary' => $this->summary(),
        ]);
    }

    public function history(Request $request): AnonymousResourceCollection
    {
        $term = $this->term($request);
        $records = DeletedParticipant::query()
            ->when($term !== '', function (Builder $query) use ($term): void {
                $query->where(function (Builder $inner) use ($term): void {
                    $inner->where('name', 'like', '%'.$term.'%')
                        ->orWhere('phone', 'like', '%'.$term.'%');
                });
            })
            ->latest('id')
            ->paginate(25)
            ->withQueryString();

        return DeletedParticipantResource::collection($records)->additional([
            'summary' => $this->summary(),
        ]);
    }

    public function export(Request $request): Response
    {
        $ranks = MazeAttempt::ranksById();
        $attempts = $this->filtered($request)->latest('id')->limit(10000)->get();

        $attempts->each(function (MazeAttempt $attempt) use ($ranks): void {
            $attempt->setAttribute('rank', $attempt->won ? ($ranks[$attempt->id] ?? null) : null);
        });

        return response($this->spreadsheet($attempts), 200, [
            'Content-Type' => 'application/vnd.ms-excel; charset=UTF-8',
            'Content-Disposition' => 'attachment; filename="goldcom-participants.xls"',
        ]);
    }

    public function destroy(Request $request, MazeAttempt $attempt): JsonResponse
    {
        DB::transaction(function () use ($request, $attempt): void {
            DeletedParticipant::archive($attempt, $request->user()?->id);
            $attempt->delete();
        });

        return response()->json(['ok' => true]);
    }

    /**
     * @return Builder<MazeAttempt>
     */
    private function filtered(Request $request): Builder
    {
        $term = $this->term($request);

        return MazeAttempt::query()->when($term !== '', function (Builder $query) use ($term): void {
            $query->where(function (Builder $inner) use ($term): void {
                $inner->where('name', 'like', '%'.$term.'%')
                    ->orWhere('phone', 'like', '%'.$term.'%');
            });
        });
    }

    private function term(Request $request): string
    {
        return str_replace(['%', '_'], '', $request->string('q')->trim()->toString());
    }

    /**
     * @return array{current: int, winners: int, deleted: int}
     */
    private function summary(): array
    {
        return [
            'current' => MazeAttempt::query()->count(),
            'winners' => MazeAttempt::query()->where('won', true)->count(),
            'deleted' => DeletedParticipant::query()->count(),
        ];
    }

    /**
     * @param  Collection<int, MazeAttempt>  $attempts
     */
    private function spreadsheet(Collection $attempts): string
    {
        $headers = ['Name', 'Phone', 'Marketing', 'Started', 'Finished', 'Steps', 'Seconds', 'Result', 'Rank'];
        $rows = [$this->xmlRow($headers)];

        foreach ($attempts as $attempt) {
            $seconds = $attempt->time_ms === null ? '' : number_format($attempt->time_ms / 1000, 1, '.', '');
            $rows[] = $this->xmlRow([
                $attempt->name,
                $attempt->phone,
                $attempt->marketing_opt_in ? 'yes' : 'no',
                $attempt->started_at?->timezone('Asia/Muscat')->toDateTimeString() ?? '',
                $attempt->finished_at?->timezone('Asia/Muscat')->toDateTimeString() ?? '',
                $attempt->steps === null ? '' : (string) $attempt->steps,
                $seconds,
                $attempt->finished_at === null ? 'playing' : ($attempt->won ? 'won' : 'lost'),
                $attempt->rank === null ? '' : (string) $attempt->rank,
            ]);
        }

        return "\xEF\xBB\xBF".'<?xml version="1.0" encoding="UTF-8"?>'
            .'<?mso-application progid="Excel.Sheet"?>'
            .'<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">'
            .'<Worksheet ss:Name="Participants"><Table>'
            .implode('', $rows)
            .'</Table></Worksheet></Workbook>';
    }

    /**
     * @param  list<string>  $cells
     */
    private function xmlRow(array $cells): string
    {
        $rendered = array_map(function (string $cell): string {
            return '<Cell><Data ss:Type="String">'.htmlspecialchars($cell, ENT_XML1 | ENT_QUOTES, 'UTF-8').'</Data></Cell>';
        }, $cells);

        return '<Row>'.implode('', $rendered).'</Row>';
    }
}
