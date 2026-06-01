<?php

namespace App\Http\Controllers;
use App\Models\Lapangan;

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
    public function index()
    {
        //
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        //
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        //
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        //
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(string $id)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        //
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        //
    }
}
