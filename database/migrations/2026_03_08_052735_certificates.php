// database/migrations/xxxx_xx_xx_create_certificates_table.php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('certificates', function (Blueprint $table) {
            $table->id();
            $table->foreignId('member_id')->nullable()->constrained()->nullOnDelete();
            $table->enum('type', ['dedication', 'baptismal']);

            $table->string('child_name');
            $table->string('born_at')->nullable();
            $table->string('born_on')->nullable();
            $table->string('father')->nullable();
            $table->string('mother')->nullable();
            $table->string('held_at')->nullable();
            $table->string('congregation')->nullable();
            $table->string('day')->nullable();
            $table->string('month')->nullable();
            $table->string('year')->nullable();
            $table->json('witnesses')->nullable();       // stored as JSON array
            $table->string('officiant_name')->nullable();
            $table->string('officiant_title')->nullable();

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('certificates');
    }
};
