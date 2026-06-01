<?php

namespace App\Models;

use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;
class User extends Authenticatable
{
    use HasFactory, Notifiable, HasApiTokens;
    
    protected $fillable = [
        'username',
        'password',
        'role',
        'nama_lengkap',
        'email',        // opsional, tidak wajib tapi bisa diisi
        'alamat',       // opsional
        'no_hp',        // opsional
    ];

    /**
     * Field yang disembunyikan saat data diubah jadi JSON/Array
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Casting tipe data field
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed', // Password otomatis di-hash saat disimpan via Eloquent
        ];
    }
}