<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Lapangan;

class LapanganSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // 1. Lapangan Pertama (Menggunakan harga default dari migration Rp 35.000)
        Lapangan::create([
            'nama_lapangan' => 'A',
            'status'        => 'Tersedia',
        ]);

        // 2. Lapangan Kedua (Menggunakan harga kustom, misal Rp 40.000 karena fasilitas lebih bagus)
        Lapangan::create([
            'nama_lapangan' => 'B',
            'harga_per_jam' => 40000,
            'status'        => 'Tersedia',
        ]);

        // 3. Lapangan Ketiga (Contoh lapangan yang sedang tidak bisa dipesan/maintenance)
        Lapangan::create([
            'nama_lapangan' => 'C',
            'harga_per_jam' => 35000,
            'status'        => 'Perbaikan',
        ]);

        $this->command->info('🎉 Data contoh lapangan berhasil ditambahkan ke database!');
    }
}