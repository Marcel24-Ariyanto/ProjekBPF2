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
       Schema::create('reservasi', function (Blueprint $table) {
            // id_reservasi sebagai Primary Key (Sesuai ERD yang digarisbawahi)
            $table->id('id_reservasi'); 
            
            // Foreign Keys (Sesuai ERD yang digarisbawahi sebagai kunci relasi)
            $table->foreignId('id_user')->constrained('users')->onDelete('cascade');
            // Menghubungkan ke tabel lapangan, sesuaikan nama kolom primary di tabel lapangan Anda (misal: id_lapangan)
            $table->foreignId('id_lapangan')->constrained('lapangan', 'id_lapangan')->onDelete('cascade');
            
            // Atribut umum reservasi
            $table->date('tanggal_main');
            $table->time('jam_mulai');
            $table->time('jam_akhir');
            
            // Menggunakan enum agar pilihan status konsisten dengan form React
            $table->enum('status_reservasi', ['Pending', 'Disetujui', 'Dibatalkan','Ditolak'])->default('Pending');
            $table->enum('status_pembayaran', ['Belum Bayar', 'Lunas'])->default('Belum Bayar');
            $table->enum('jenis_pembayaran', ['Transfer', 'Cash'])->default('Cash');
            
            // Total harga menggunakan jenis data decimal/integer murni
            $table->decimal('total_harga', 10, 2); 
            
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('reservasi');
    }
};
