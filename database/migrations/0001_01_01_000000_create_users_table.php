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
        // 1. TABEL USERS (Menggunakan ID standar)
        Schema::create('users', function (Blueprint $table) {
            $table->id(); // Kembali menjadi 'id' standar Laravel
            $table->string('username')->unique(); // Wajib dan Unik
            $table->string('password'); // Wajib
            $table->enum('role', ['admin', 'pelanggan']); // Wajib (admin atau customer)
            $table->string('nama_lengkap'); // Wajib
            
            // Field Opsional (Boleh Kosong / Nullable)
            $table->string('email')->unique()->nullable(); 
            $table->string('alamat')->nullable();
            $table->string('no_hp')->nullable();

            $table->timestamp('email_verified_at')->nullable();
            $table->rememberToken();
            $table->timestamps();
        });

        // 2. TABEL PASSWORD RESET TOKENS
        Schema::create('password_reset_tokens', function (Blueprint $table) {
            $table->string('email')->primary();
            $table->string('token');
            $table->timestamp('created_at')->nullable();
        });

        // 3. TABEL SESSIONS (Kembali menggunakan user_id)
        Schema::create('sessions', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->foreignId('user_id')->nullable()->index(); // Kembali standar 'user_id'
            $table->string('ip_address', 45)->nullable();
            $table->text('user_agent')->nullable();
            $table->longText('payload');
            $table->integer('last_activity')->index();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('sessions');
        Schema::dropIfExists('password_reset_tokens');
        Schema::dropIfExists('users');
    }
};