<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('deleted_participants', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('maze_attempt_id');
            $table->string('name');
            $table->string('phone', 20);
            $table->string('phone_normalized', 15);
            $table->boolean('marketing_opt_in')->default(false);
            $table->unsignedInteger('seed');
            $table->unsignedTinyInteger('cols');
            $table->unsignedTinyInteger('rows');
            $table->unsignedSmallInteger('time_limit_seconds');
            $table->timestamp('started_at');
            $table->unsignedBigInteger('started_unix_ms');
            $table->timestamp('finished_at')->nullable();
            $table->unsignedInteger('steps')->nullable();
            $table->unsignedInteger('time_ms')->nullable();
            $table->boolean('won')->nullable();
            $table->unsignedInteger('rank')->nullable();
            $table->foreignId('deleted_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('deleted_participants');
    }
};
