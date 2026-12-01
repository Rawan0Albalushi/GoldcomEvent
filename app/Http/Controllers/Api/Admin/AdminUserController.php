<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreAdminRequest;
use App\Http\Requests\UpdateAdminRequest;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Validation\ValidationException;

class AdminUserController extends Controller
{
    public function index(): JsonResponse
    {
        $users = User::query()->orderBy('name')->get(['id', 'name', 'email']);

        return response()->json([
            'users' => $users->map(fn (User $user): array => $this->payload($user))->values(),
        ]);
    }

    public function store(StoreAdminRequest $request): JsonResponse
    {
        $user = User::query()->create($request->safe()->only(['name', 'email', 'password']));

        return response()->json(['user' => $this->payload($user)], 201);
    }

    public function update(UpdateAdminRequest $request, User $user): JsonResponse
    {
        $data = $request->safe()->only(['name', 'email']);

        if ($request->filled('password')) {
            $data['password'] = $request->string('password')->toString();
        }

        $user->update($data);

        return response()->json(['user' => $this->payload($user)]);
    }

    public function destroy(User $user): JsonResponse
    {
        if (User::query()->count() <= 1) {
            throw ValidationException::withMessages([
                'user' => 'last_admin',
            ]);
        }

        if ($user->is(request()->user())) {
            throw ValidationException::withMessages([
                'user' => 'cannot_delete_self',
            ]);
        }

        $user->delete();

        return response()->json(['ok' => true]);
    }

    /**
     * @return array{id: int, name: string, email: string}
     */
    private function payload(User $user): array
    {
        return [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
        ];
    }
}
