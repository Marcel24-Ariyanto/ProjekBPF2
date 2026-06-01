<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Reservasi;
use App\Models\Lapangan; // Opsional jika dibutuhkan konversi nama ke ID
use Illuminate\Support\Facades\DB;

class ReservasiController extends Controller
{
    /**
     * INDEX: Mengambil data daftar reservasi
     */
    public function index(Request $request)
    {
        try {
            $tanggal = $request->query('tanggal');

            $query = Reservasi::query();

            // Jika React mengirimkan filter tanggal spesifik
            if ($tanggal) {
                $query->whereDate('tanggal_main', $tanggal);
            }

            $data = $query->orderBy('tanggal_main', 'desc')
                          ->orderBy('jam_mulai', 'asc')
                          ->get();

            return response()->json([
                'success' => true,
                'message' => 'Data reservasi berhasil diambil.',
                'data' => $data
            ], 200);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Gagal mengambil data: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * STORE: Menyimpan reservasi TUNGGAL (FormReservasi.jsx)
     */
    public function store(Request $request)
    {
        // Validasi payload data sesuai state formData di React Anda
        $request->validate([
            'idUser'           => 'required',
            'lapangan'         => 'required', // Berisi ID Lapangan
            'tanggalMain'      => 'required|date',
            'jamMulai'         => 'required',
            'jamAkhir'         => 'required',
            'statusReservasi'  => 'required',
            'statusPembayaran' => 'required',
            'jenisPembayaran'  => 'required',
            'totalHarga'       => 'required|numeric',
        ]);

        $idLapangan   = $request->lapangan;
        $tanggalMain  = $request->tanggalMain;
        $jamMulai     = $request->jamMulai;
        $jamAkhir     = $request->jamAkhir;

        // Cek apakah jam bentrok di database (Hanya mengecek status yang bukan 'Dibatalkan')
        $isBentrok = Reservasi::where('id_lapangan', $idLapangan)
            ->whereDate('tanggal_main', $tanggalMain)
            ->where('status_reservasi', '!=', 'Dibatalkan')
            ->where(function ($query) use ($jamMulai, $jamAkhir) {
                $query->where('jam_mulai', '<', $jamAkhir)
                      ->where('jam_akhir', '>', $jamMulai);
            })->exists();

        if ($isBentrok) {
            return response()->json([
                'success' => false,
                'message' => "⚠️ Gagal! Jadwal pada jam $jamMulai s/d $jamAkhir untuk lapangan ini sudah di-booking."
            ], 422);
        }

        try {
            // Mapping dari camelCase React ke snake_case kolom database Anda
            $reservasi = Reservasi::create([
                'id_user'           => $request->idUser,
                'id_lapangan'       => $idLapangan,
                'tanggal_main'      => $tanggalMain,
                'jam_mulai'         => $jamMulai,
                'jam_akhir'         => $jamAkhir,
                'status_reservasi'  => $request->statusReservasi,
                'status_pembayaran' => $request->statusPembayaran,
                'jenis_pembayaran'  => $request->jenisPembayaran,
                'total_harga'       => $request->totalHarga,
            ]);

            return response()->json([
                'success' => true,
                'message' => '🎉 Data Reservasi Berhasil Disimpan!',
                'data'    => $reservasi
            ], 201);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Gagal menyimpan data ke database: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * STORE MULTI: Menyimpan reservasi GANDA sekaligus (FormReservasiGanda.jsx)
     */
    public function storeMulti(Request $request)
    {
        // Validasi payload data sesuai state finalPayload di React Ganda Anda
        $request->validate([
            'idUser'           => 'required',
            'statusReservasi'  => 'required',
            'statusPembayaran' => 'required',
            'jenisPembayaran'  => 'required',
            'totalBayar'       => 'required|numeric',
            'rincianBooking'   => 'required|array|min:1',
        ]);

        $rincianBooking = $request->rincianBooking;

        // DB Transaction digunakan agar jika salah satu lapangan bentrok, seluruh data dibatalkan otomatis (aman)
        DB::beginTransaction();

        try {
            foreach ($rincianBooking as $index => $item) {
                
                // Konversi Nama Lapangan ke ID jika di rincianBooking masih berupa string nama (e.g., "Lapangan A")
                $lapangan = Lapangan::where('nama_lapangan', $item['lapangan'])->first();
                $idLapangan = $lapangan ? $lapangan->id_lapangan : $item['lapangan'];

                $tanggalMain = $item['tanggalMain'];
                $jamMulai    = $item['jamMulai'];
                $jamAkhir    = $item['jamAkhir'];

                // Pengecekan bentrok jadwal di database
                $isBentrok = Reservasi::where('id_lapangan', $idLapangan)
                    ->whereDate('tanggal_main', $tanggalMain)
                    ->where('status_reservasi', '!=', 'Dibatalkan')
                    ->where(function ($query) use ($jamMulai, $jamAkhir) {
                        $query->where('jam_mulai', '<', $jamAkhir)
                              ->where('jam_akhir', '>', $jamMulai);
                    })->exists();

                if ($isBentrok) {
                    DB::rollBack();
                    return response()->json([
                        'success' => false,
                        'message' => "⚠️ Lapangan '" . $item['lapangan'] . "' bentrok pada jam $jamMulai - $jamAkhir! Transaksi dibatalkan."
                    ], 422);
                }

                // Simpan baris item data booking ganda
                Reservasi::create([
                    'id_user'           => $request->idUser,
                    'id_lapangan'       => $idLapangan,
                    'tanggal_main'      => $tanggalMain,
                    'jam_mulai'         => $jamMulai,
                    'jam_akhir'         => $jamAkhir,
                    'status_reservasi'  => $request->statusReservasi,
                    'status_pembayaran' => $request->statusPembayaran,
                    'jenis_pembayaran'  => $request->jenisPembayaran,
                    'total_harga'       => $item['subTotal'], // Subtotal per lapangan
                ]);
            }

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => '🎉 Semua data reservasi ganda berhasil disimpan!'
            ], 201);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Terjadi kesalahan sistem: ' . $e->getMessage()
            ], 500);
        }
    }
}