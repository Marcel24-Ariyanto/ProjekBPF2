<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('lapangan', function (Blueprint $table) {
            $table->id('id_lapangan');
            $table->string('nama_lapangan'); // Contoh: Lapangan A, Lapangan B
            $table->integer('harga_per_jam')->default(100000); // Menyimpan harga dinamis jika nanti ada lapangan yang harganya beda
            $table->enum('status', ['Tersedia', 'Perbaikan'])->default('Tersedia');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('lapangan');
    }
};