<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Reservasi extends Model
{
    use HasFactory;

    // 1. Deklarasikan nama tabel secara eksplisit (sesuai database)
    protected $table = 'reservasi';

    // 2. Deklarasikan Primary Key khusus (sesuai ERD)
    protected $primaryKey = 'id_reservasi';

    // 3. Daftarkan kolom yang bisa diisi secara massal (Mass Assignment)
    protected $fillable = [
        'id_user',
        'id_lapangan',
        'tanggal_main',
        'jam_mulai',
        'jam_akhir',
        'status_reservasi',
        'status_pembayaran',
        'jenis_pembayaran',
        'total_harga',
        
    ];
    

    public function user()
    {
        return $this->belongsTo(User::class, 'id_user', 'id');
    }

    public function lapangan()
    {
        return $this->belongsTo(Lapangan::class, 'id_lapangan', 'id_lapangan');
    }

}