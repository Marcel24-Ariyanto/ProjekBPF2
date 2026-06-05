<?php

namespace App\Http\Controllers;
use App\Models\Lapangan;
use Illuminate\Support\Facades\Validator;
use Illuminate\Http\Request;

class LapanganController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function listAllLapangan()
    {
        try {
            // Mengambil semua data lapangan dari tabel 'lapangan'
            $lapangan = Lapangan::all();

            // Jika hanya ingin menampilkan yang statusnya 'Tersedia', gunakan baris di bawah ini:
            // $lapangan = Lapangan::where('status', 'Tersedia')->get();

            return response()->json([
                'success' => true,
                'message' => 'Berhasil memuat daftar lapangan.',
                'data'    => $lapangan
            ], 200);

        } catch (\Exception $e) {
            // Jika terjadi error (misal: tabel belum di-migrate), kirim status 500 beserta detailnya
            return response()->json([
                'success' => false,
                'message' => 'Terjadi kesalahan pada server saat mengambil data lapangan.',
                'error'   => $e->getMessage()
            ], 500);
        }}
    public function index(Request $request)
    {
        try {
            $query = Lapangan::query();

            // Filter Pencarian Berdasarkan Nama Lapangan
            if ($request->has('search') && $request->search != '') {
                $query->where('nama_lapangan', 'like', '%' . $request->search . '%');
            }

            // Filter Berdasarkan Status (Aktif / Non-Aktif)
            if ($request->has('status') && $request->status != 'Semua') {
                $query->where('status', $request->status);
            }

            // Menggunakan pagination Laravel (Misal: 10 data per halaman)
            // Ini akan menghasilkan object data yang diinginkan React (.current_page, .last_page, .total)
            $lapangan = $query->orderBy('created_at', 'desc')->paginate(10);

            // Menghitung statistik konstan untuk komponen Card di atas tabel React
            $total_aktif = Lapangan::where('status', 'Aktif')->count();
            $total_non_aktif = Lapangan::where('status', 'Non-Aktif')->count();

            return response()->json([
                'success' => true,
                'message' => 'Berhasil memuat data lapangan.',
                'data' => $lapangan,
                'total_aktif' => $total_aktif,
                'total_non_aktif' => $total_non_aktif
            ], 200);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Gagal memuat data: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * 2. STORE DATA (Tambah Lapangan Baru)
     */
    public function store(Request $request)
    {
        // Validasi input data sesuai kolom $fillable Anda
        $validator = Validator::make($request->all(), [
            'nama_lapangan' => 'required|string|max:255',
            'harga_per_jam' => 'required|numeric|min:0',
            'status'        => 'required|in:Tersedia,Perbaikan',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validasi gagal',
                'errors'  => $validator->errors()
            ], 422);
        }

        try {
            $lapangan = Lapangan::create([
                'nama_lapangan' => $request->nama_lapangan,
                'harga_per_jam' => $request->harga_per_jam,
                'status'        => $request->status,
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Lapangan baru berhasil ditambahkan!',
                'data'    => $lapangan
            ], 210);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Gagal menambahkan lapangan: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * 3. SHOW DATA (Ambil 1 Data Lapangan Spesifik untuk Form Edit di React)
     */
    public function show($id)
    {
        try {
            // Jika Primary Key Anda di model bukan 'id' melainkan 'id_lapangan', 
            // Laravel otomatis menyesuaikan jika properti $primaryKey sudah diset di Model.
            $lapangan = Lapangan::find($id);

            if (!$lapangan) {
                return response()->json([
                    'success' => false,
                    'message' => 'Data lapangan tidak ditemukan.'
                ], 404);
            }

            return response()->json([
                'success' => true,
                'message' => 'Detail data lapangan ditemukan.',
                'data'    => $lapangan
            ], 200);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Terjadi kesalahan server: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * 4. UPDATE DATA (Simpan Perubahan Lapangan)
     */
    public function update(Request $request, $id)
    {
        $lapangan = Lapangan::find($id);

        if (!$lapangan) {
            return response()->json([
                'success' => false,
                'message' => 'Data lapangan tidak ditemukan.'
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'nama_lapangan' => 'required|string|max:255',
            'harga_per_jam' => 'required|numeric|min:0',
            'status'        => 'required|in:Tersedia,Perbaikan',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validasi gagal',
                'errors'  => $validator->errors()
            ], 422);
        }

        try {
            $lapangan->update([
                'nama_lapangan' => $request->nama_lapangan,
                'harga_per_jam' => $request->harga_per_jam,
                'status'        => $request->status,
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Data lapangan berhasil diperbarui!',
                'data'    => $lapangan
            ], 200);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Gagal memperbarui data: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Update the specified resource in storage.
     */
    

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        //
    }
}
