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
        Schema::create('maze_attempts', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('phone', 20);
            $table->string('phone_normalized', 15)->unique();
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
            $table->timestamps();

            $table->index(['won', 'time_ms', 'steps']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('maze_attempts');
    }
};
