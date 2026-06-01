<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Lapangan extends Model
{
    use HasFactory;

    // 1. Sesuaikan nama tabel (karena di migration menggunakan 'lapangan')
    protected $table = 'lapangan';

    // 2. Sesuaikan Custom Primary Key Anda
    protected $primaryKey = 'id_lapangan';

    // Jika id_lapangan Anda AUTO_INCREMENT dan bertipe integer (bawaan $table->id())
    public $incrementing = true;
    protected $keyType = 'int';

    // 3. Kolom yang diizinkan untuk diisi massal (Mass Assignment)
    protected $fillable = [
        'nama_lapangan',
        'harga_per_jam',
        'status',
    ];

    // 4. Casting tipe data (opsional, untuk memastikan harga keluar sebagai integer di JSON)
    protected $casts = [
        'harga_per_jam' => 'integer',
    ];
}