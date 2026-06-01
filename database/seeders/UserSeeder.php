<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\User;use Illuminate\Support\Facades\Hash;
class UserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        if (!User::where('username', 'admin')->exists()) {
            User::create([
                'username'     => 'admin',
                
                // Jika di model User Anda SUDAH menggunakan casts 'password' => 'hashed', 
                // Anda cukup menuliskan string mentah: 'admin123'
                // Namun, menggunakan Hash::make() di bawah ini jauh lebih aman dan kompatibel di segala kondisi Laravel.
                'password'     => Hash::make('admin123'), 
                
                'role'         => 'admin',
                'nama_lengkap' => 'Administrator GOR Garuda 99',
                'email'        => 'admin.gor@gmail.com',
                'alamat'       => 'Jl. Garuda No. 99',
                'no_hp'        => '081234567890',
            ]);

            $this->command->info('🎉 Akun Admin berhasil dibuat! Username: admin | Password: admin123');
        } else {
            $this->command->warn('⚠️ Akun dengan username [admin] sudah terdaftar sebelumnya.');
        }
    
    }
}
