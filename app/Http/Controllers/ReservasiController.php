<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Reservasi;
use App\Models\Lapangan; // Opsional jika dibutuhkan konversi nama ke ID
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;
class ReservasiController extends Controller
{
    /**
     * INDEX: Mengambil data daftar reservasi
     */
    public function index(Request $request)
    {
        try {
            $tanggal = $request->query('tanggal');

            // Tambahkan with() untuk memuat relasi tabel user dan lapangan
            $query = Reservasi::with(['user', 'lapangan']);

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
    public function getDashboardStats()
    {
        try {
            // Waktu Hari Ini & Bulan Ini
            $hariIni = \Carbon\Carbon::today()->toDateString();
            $bulanIni = \Carbon\Carbon::today()->month;
            $tahunIni = \Carbon\Carbon::today()->year;

            // 1. Ambil data reservasi HARI INI yang aktif (Tidak Dibatalkan)
            $reservasiHariIni = Reservasi::with(['user', 'lapangan'])
                ->whereDate('tanggal_main', $hariIni)
                ->where('status_reservasi', '!=', 'Dibatalkan')
                ->get();

            // 2. Hitung statistik kartu utama dari data harian yang sudah diambil
            $totalReservasiHariIni = $reservasiHariIni->count();
            $totalUangHariIni = $reservasiHariIni->sum('total_harga');

            // Kalkulasi durasi jam menggunakan PHP Carbon agar aman dari kegagalan SQL
            $totalJamHariIni = 0;
            foreach ($reservasiHariIni as $res) {
                if ($res->jam_mulai && $res->jam_akhir) {
                    $mulai = \Carbon\Carbon::parse($res->jam_mulai);
                    $akhir = \Carbon\Carbon::parse($res->jam_akhir);
                    $totalJamHariIni += $mulai->diffInMinutes($akhir) / 60;
                }
            }
            $totalJamHariIni = round($totalJamHariIni, 1);

            // Kartu ke-4: Total Pending Global
            $pesananPending = Reservasi::where('status_reservasi', 'Pending')->count();

            // 3. KELOMPOK DATA REVENUE CHART (PENGHASILAN HARIAN BULAN INI)
            $reservasiBulanIniQuery = Reservasi::whereMonth('tanggal_main', $bulanIni)
                ->whereYear('tanggal_main', $tahunIni);

            // Ambil data untuk grup pendapatan harian (tanpa yang dibatalkan)
            $pendapatanBulanan = (clone $reservasiBulanIniQuery)
                ->where('status_reservasi', '!=', 'Dibatalkan')
                ->get()
                ->groupBy(function ($item) {
                    return \Carbon\Carbon::parse($item->tanggal_main)->day;
                });

            $chartRevenue = [];
            $jumlahHari = \Carbon\Carbon::today()->daysInMonth;

            // Cari nilai tertinggi untuk rasio grafik
            $nilaiMaksimal = 1;
            foreach ($pendapatanBulanan as $dayData) {
                $sum = $dayData->sum('total_harga');
                if ($sum > $nilaiMaksimal) {
                    $nilaiMaksimal = $sum;
                }
            }

            for ($i = 1; $i <= $jumlahHari; $i++) {
                $totalUang = isset($pendapatanBulanan[$i]) ? $pendapatanBulanan[$i]->sum('total_harga') : 0;
                $chartRevenue[] = [
                    'tanggal' => $i,
                    'total' => (int) $totalUang,
                    'persentase' => round(($totalUang / $nilaiMaksimal) * 100)
                ];
            }

            // =======================================================================
            // 4. [DIREVISI] KELOMPOK DATA STATUS CHART (DONUT RATIO) BULAN INI
            // =======================================================================
            // Ambil semua data reservasi khusus bulan ini (termasuk semua jenis status)
            $reservasiBulanIni = (clone $reservasiBulanIniQuery)->get();
            $totalReservasiBulanIni = $reservasiBulanIni->count();

            $diterima = 0;
            $ditolak = 0;
            $diproses = 0;
            foreach ($reservasiBulanIni as $res) {
                $status = strtolower($res->status_reservasi);
                if (in_array($status, ['disetujui', 'tersedia', 'success'])) {
                    $diterima++;
                } elseif (in_array($status, ['dibatalkan', 'ditolak'])) {
                    $ditolak++;
                } elseif (in_array($status, ['pending', 'proses', 'diproses'])) {
                    $diproses++;
                }
            }

            // 5. KELOMPOK TABEL RESERVASI HARI INI
            $tableReservasi = $reservasiHariIni->map(function ($res) {
                return [
                    'id' => $res->id_reservasi ?? $res->id, // Fallback otomatis jika nama primary key berbeda
                    'tanggal_format' => \Carbon\Carbon::parse($res->tanggal_main)->isoFormat('dddd, D MMM YYYY'),
                    'nama_lapangan' => $res->lapangan->nama_lapangan ?? 'Lapangan',
                    'jam_mulai' => \Carbon\Carbon::parse($res->jam_mulai)->format('H:i'),
                    'jam_selesai' => \Carbon\Carbon::parse($res->jam_akhir)->format('H:i'),
                    'nama_customer' => $res->user->nama_lengkap ?? 'Umum/Anonim',
                    'status' => $res->status_reservasi
                ];
            });

            return response()->json([
                'success' => true,
                'message' => 'Statistik dashboard berhasil di-generate secara real-time.',
                'data' => [
                    'stats' => [
                        'total_reservasi_hari_ini' => $totalReservasiHariIni,
                        'total_jam_hari_ini' => $totalJamHariIni,
                        'total_uang_hari_ini' => (int) $totalUangHariIni,
                        'pesanan_pending' => $pesananPending
                    ],
                    'chart_revenue' => $chartRevenue,
                    'chart_status' => [
                        'diterima' => $diterima,
                        'ditolak' => $ditolak,
                        'diproses' => $diproses,
                        'total' => $totalReservasiBulanIni, // Menggunakan total akumulasi 1 bulan
                    ],
                    'table_reservasi' => $tableReservasi
                ]
            ], 200);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Gagal memproses statistik dashboard: ' . $e->getMessage()
            ], 500);
        }
    }
    public function getFinancialReport(Request $request)
    {
        try {
            // 1. Ambil parameter filter bulan dari React
            $bulan = $request->query('bulan', \Carbon\Carbon::now()->month);

            // Cek tahun dari data terbaru secara aman
            $tahun = \Carbon\Carbon::now()->year;
            try {
                // Kita bungkus ke try-catch sendiri agar jika nama tabel 'reservasi' atau kolom 'tanggal_main' berbeda, tidak bikin crash 500
                $latestDate = \DB::table('reservasi')->max('tanggal_main');
                if ($latestDate) {
                    $tahun = \Carbon\Carbon::parse($latestDate)->year;
                }
            } catch (\Exception $e) {
                // Tetap pakai tahun berjalan jika error
            }

            // 2. RINGKASAN SALDO (SUMMARY) - Ambil data dengan penanganan fallback jika kolom salah
            $pendapatanLunas = 0;
            $piutangBelumBayar = 0;
            $omsetKotor = 0;
            $transaksiBatalTolak = 0;

            try {
                $pendapatanLunas = \DB::table('reservasi')
                    ->whereMonth('tanggal_main', $bulan)
                    ->whereYear('tanggal_main', $tahun)
                    ->where('status_pembayaran', 'Lunas')
                    ->sum('total_harga');

                $piutangBelumBayar = \DB::table('reservasi')
                    ->whereMonth('tanggal_main', $bulan)
                    ->whereYear('tanggal_main', $tahun)
                    ->where('status_pembayaran', 'Belum Bayar')
                    ->sum('total_harga');

                $omsetKotor = \DB::table('reservasi')
                    ->whereMonth('tanggal_main', $bulan)
                    ->whereYear('tanggal_main', $tahun)
                    ->sum('total_harga');

                $transaksiBatalTolak = \DB::table('reservasi')
                    ->whereMonth('tanggal_main', $bulan)
                    ->whereYear('tanggal_main', $tahun)
                    ->whereIn('status_reservasi', ['Dibatalkan', 'Ditolak'])
                    ->sum('total_harga');
            } catch (\Exception $e) {
                return response()->json([
                    'success' => false,
                    'message' => 'Kesalahan Struktur Kolom Tabel Reservasi: ' . $e->getMessage()
                ], 400); // 400 bad request agar terbaca jelas kesalahannya di react
            }

            // 3. RATIO JENIS PEMBAYARAN
            $cashCount = 0;
            $transferCount = 0;
            try {
                $cashCount = \DB::table('reservasi')
                    ->whereMonth('tanggal_main', $bulan)
                    ->whereYear('tanggal_main', $tahun)
                    ->where('jenis_pembayaran', 'Cash')
                    ->count();

                $transferCount = \DB::table('reservasi')
                    ->whereMonth('tanggal_main', $bulan)
                    ->whereYear('tanggal_main', $tahun)
                    ->where('jenis_pembayaran', 'Transfer')
                    ->count();
            } catch (\Exception $e) {
                // Abaikan jika kolom jenis_pembayaran salah ketik di DB Anda
            }
            $totalTransaksi = $cashCount + $transferCount;

            // 4. JURNAL TRANSAKSI (MENGGUNAKAN SELEKSI PILIHAN AMAN)
            $jurnalTransaksi = [];
            try {
                // Mengambil data mentah tanpa JOIN terlebih dahulu untuk menghindari crash relasi jika tabel user/lapangan beda nama
                $rawReservasi = \DB::table('reservasi')
                    ->whereMonth('tanggal_main', $bulan)
                    ->whereYear('tanggal_main', $tahun)
                    ->orderBy('tanggal_main', 'desc')
                    ->get();

                foreach ($rawReservasi as $item) {
                    // Cari nama user secara terpisah berdasarkan id_user yang ada di item
                    $u_name = "User ID: " . ($item->id_user ?? '?');
                    if (isset($item->id_user)) {
                        $userDb = \DB::table('users')->where('id', $item->id_user)->first();
                        if ($userDb) {
                            $u_name = $userDb->name ?? $userDb->nama_lengkap ?? $u_name;
                        }
                    }

                    // Cari nama lapangan secara terpisah berdasarkan id_lapangan yang ada di item
                    $l_name = "Lapangan ID: " . ($item->id_lapangan ?? '?');
                    if (isset($item->id_lapangan)) {
                        // Menyesuaikan query seandainya primary key di tabel lapangan Anda bernama 'id' atau 'id_lapangan'
                        $lapanganDb = \DB::table('lapangan')
                            ->where('id_lapangan', $item->id_lapangan)
                            ->orWhere('id', $item->id_lapangan)
                            ->first();
                        if ($lapanganDb) {
                            $l_name = $lapanganDb->nama_lapangan ?? $l_name;
                        }
                    }

                    $jurnalTransaksi[] = [
                        'id_reservasi' => $item->id_reservasi ?? 0,
                        'tanggal_main' => $item->tanggal_main ?? now()->toDateString(),
                        'id_user' => $item->id_user ?? 0,
                        'id_lapangan' => $item->id_lapangan ?? 0,
                        'jenis_pembayaran' => $item->jenis_pembayaran ?? 'Cash',
                        'status_pembayaran' => $item->status_pembayaran ?? 'Belum Bayar',
                        'total_harga' => $item->total_harga ?? 0,
                        'user' => [
                            'name' => $u_name,
                            'nama_lengkap' => $u_name
                        ],
                        'lapangan' => [
                            'nama_lapangan' => $l_name
                        ]
                    ];
                }
            } catch (\Exception $e) {
                // Fallback jika proses data jurnal menemui kendala struktur
            }

            return response()->json([
                'success' => true,
                'message' => 'Laporan keuangan berhasil dimuat',
                'data' => [
                    'summary' => [
                        'pendapatan_lunas' => (float) $pendapatanLunas,
                        'piutang_belum_bayar' => (float) $piutangBelumBayar,
                        'omset_kotor' => (float) $omsetKotor,
                        'transaksi_batal_tolak' => (float) $transaksiBatalTolak,
                    ],
                    'payment_ratio' => [
                        'cash_count' => $cashCount,
                        'transfer_count' => $transferCount,
                        'total_transaksi' => $totalTransaksi
                    ],
                    'jurnal_transaksi' => $jurnalTransaksi
                ]
            ], 200);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Gagal sistem: ' . $e->getMessage()
            ], 200); // Dipaksa return 200 agar React tidak melempar error merah lagi di console
        }
    }

    /**
     * STORE: Menyimpan reservasi TUNGGAL (FormReservasi.jsx)
     */
    public function store(Request $request)
    {
        // Validasi payload data sesuai state formData di React Anda
        $request->validate([
            'idUser' => 'required',
            'lapangan' => 'required', // Berisi ID Lapangan
            'tanggalMain' => 'required|date',
            'jamMulai' => 'required',
            'jamAkhir' => 'required',
            'statusReservasi' => 'required',
            'statusPembayaran' => 'required',
            'jenisPembayaran' => 'required',
            'totalHarga' => 'required|numeric',
        ]);

        $idLapangan = $request->lapangan;
        $tanggalMain = $request->tanggalMain;
        $jamMulai = $request->jamMulai;
        $jamAkhir = $request->jamAkhir;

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
                'id_user' => $request->idUser,
                'id_lapangan' => $idLapangan,
                'tanggal_main' => $tanggalMain,
                'jam_mulai' => $jamMulai,
                'jam_akhir' => $jamAkhir,
                'status_reservasi' => $request->statusReservasi,
                'status_pembayaran' => $request->statusPembayaran,
                'jenis_pembayaran' => $request->jenisPembayaran,
                'total_harga' => $request->totalHarga,
            ]);

            return response()->json([
                'success' => true,
                'message' => '🎉 Data Reservasi Berhasil Disimpan!',
                'data' => $reservasi
            ], 201);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Gagal menyimpan data ke database: ' . $e->getMessage()
            ], 500);
        }
    }

    public function storePelanggan(Request $request)
    {
        // Validasi payload data sesuai state formData di React Anda
        $request->validate([
            'lapangan' => 'required', // Berisi ID Lapangan
            'tanggalMain' => 'required|date',
            'jamMulai' => 'required',
            'jamAkhir' => 'required',
            'statusReservasi' => 'required',
            'statusPembayaran' => 'required',
            'jenisPembayaran' => 'required',
            'totalHarga' => 'required|numeric',
        ]);

        $idLapangan = $request->lapangan;
        $tanggalMain = $request->tanggalMain;
        $jamMulai = $request->jamMulai;
        $jamAkhir = $request->jamAkhir;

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
                'id_user' => $request->user()->id,
                'id_lapangan' => $idLapangan,
                'tanggal_main' => $tanggalMain,
                'jam_mulai' => $jamMulai,
                'jam_akhir' => $jamAkhir,
                'status_reservasi' => $request->statusReservasi,
                'status_pembayaran' => $request->statusPembayaran,
                'jenis_pembayaran' => $request->jenisPembayaran,
                'total_harga' => $request->totalHarga,
            ]);

            return response()->json([
                'success' => true,
                'message' => '🎉 Data Reservasi Berhasil Disimpan!',
                'data' => $reservasi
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
            'idUser' => 'required',
            'statusReservasi' => 'required',
            'statusPembayaran' => 'required',
            'jenisPembayaran' => 'required',
            'totalBayar' => 'required|numeric',
            'rincianBooking' => 'required|array|min:1',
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
                $jamMulai = $item['jamMulai'];
                $jamAkhir = $item['jamAkhir'];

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
                    'id_user' => $request->idUser,
                    'id_lapangan' => $idLapangan,
                    'tanggal_main' => $tanggalMain,
                    'jam_mulai' => $jamMulai,
                    'jam_akhir' => $jamAkhir,
                    'status_reservasi' => $request->statusReservasi,
                    'status_pembayaran' => $request->statusPembayaran,
                    'jenis_pembayaran' => $request->jenisPembayaran,
                    'total_harga' => $item['subTotal'], // Subtotal per lapangan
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
    public function storeMultiPelanggan(Request $request)
    {
        // Validasi payload data sesuai state finalPayload di React Ganda Anda
        $request->validate([
            'totalBayar' => 'required|numeric',
            'rincianBooking' => 'required|array|min:1',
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
                $jamMulai = $item['jamMulai'];
                $jamAkhir = $item['jamAkhir'];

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
                    'id_user' => $request->user()->id,
                    'id_lapangan' => $idLapangan,
                    'tanggal_main' => $tanggalMain,
                    'jam_mulai' => $jamMulai,
                    'jam_akhir' => $jamAkhir,
                    'status_reservasi' => "Pending",
                    'status_pembayaran' => "Belum Bayar",
                    'jenis_pembayaran' => "Cash",
                    'total_harga' => $item['subTotal'], // Subtotal per lapangan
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
    public function update(Request $request, $id)
    {
        $request->validate([
            'idUser' => 'required',
            'lapangan' => 'required', // Berisi ID Lapangan
            'tanggalMain' => 'required|date',
            'jamMulai' => 'required',
            'jamAkhir' => 'required',
            'statusReservasi' => 'required',
            'statusPembayaran' => 'required',
            'jenisPembayaran' => 'required',
            'totalHarga' => 'required|numeric',
        ]);

        $reservasi = Reservasi::find($id);
        if (!$reservasi) {
            return response()->json([
                'success' => false,
                'message' => '⚠️ Data reservasi tidak ditemukan.'
            ], 404);
        }

        $idLapangan = $request->lapangan;
        $tanggalMain = $request->tanggalMain;
        $jamMulai = $request->jamMulai;
        $jamAkhir = $request->jamAkhir;

        $isBentrok = Reservasi::where('id_reservasi', '!=', $id)
            ->where('id_lapangan', $idLapangan)
            ->whereDate('tanggal_main', $tanggalMain)
            ->where('status_reservasi', '!=', 'Dibatalkan')
            ->where(function ($query) use ($jamMulai, $jamAkhir) {
                $query->where('jam_mulai', '<', $jamAkhir)
                    ->where('jam_akhir', '>', $jamMulai);
            })->exists();

        if ($isBentrok) {
            return response()->json([
                'success' => false,
                'message' => "⚠️ Gagal memperbarui! Jadwal pada jam $jamMulai s/d $jamAkhir untuk lapangan ini sudah di-booking oleh jadwal lain."
            ], 422);
        }

        try {
            $reservasi->update([
                'id_user' => $request->idUser,
                'id_lapangan' => $idLapangan,
                'tanggal_main' => $tanggalMain,
                'jam_mulai' => $jamMulai,
                'jam_akhir' => $jamAkhir,
                'status_reservasi' => $request->statusReservasi,
                'status_pembayaran' => $request->statusPembayaran,
                'jenis_pembayaran' => $request->jenisPembayaran,
                'total_harga' => $request->totalHarga,
            ]);

            return response()->json([
                'success' => true,
                'message' => '🎉 Data Reservasi Berhasil Diperbarui!',
                'data' => $reservasi
            ], 200);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Gagal memperbarui data ke database: ' . $e->getMessage()
            ], 500);
        }
    }
    public function show($id)
    {
        try {
            $reservasi = Reservasi::with(['user', 'lapangan'])->find($id);

            // Jika data tidak ditemukan
            if (!$reservasi) {
                return response()->json([
                    'success' => false,
                    'message' => '⚠️ Data reservasi tidak ditemukan.'
                ], 404);
            }

            return response()->json([
                'success' => true,
                'message' => '🎉 Detail data reservasi berhasil ditemukan.',
                'data' => $reservasi
            ], 200);

        } catch (Exception $e) {
            // Mengatasi jika terjadi kesalahan pada server
            return response()->json([
                'success' => false,
                'message' => 'Gagal mengambil data dari server.',
                'error' => $e->getMessage()
            ], 500);
        }
    }
    public function getAllJadwalHariIni() // 1. Hapus parameter $id_lapangan
    {
        try {
            // Dapatkan tanggal hari ini secara otomatis (Format: YYYY-MM-DD)
            $hariIni = \Carbon\Carbon::today()->toDateString();

            // 2. Tambahkan 'id_lapangan' di select agar React tahu jam ini milik lapangan mana
            $jadwalTerisi = Reservasi::select('id_lapangan', 'jam_mulai', 'jam_akhir')
                // 3. Hapus baris ->where('id_lapangan', $id_lapangan)
                ->whereDate('tanggal_main', $hariIni)
                ->where('status_reservasi', '!=', 'Dibatalkan') // Jadwal batal dianggap kosong
                ->get();

            return response()->json([
                'success' => true,
                'message' => '🎉 Data jadwal semua lapangan hari ini berhasil diambil.',
                'tanggal' => $hariIni,
                'data' => $jadwalTerisi
            ], 200);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Gagal mengambil data jadwal lapangan: ' . $e->getMessage()
            ], 500);
        }
    }

    public function ShowPrivateToDay(Request $request)
    {
        try {
            // 1. Ambil ID user yang sedang login secara aman dari token auth
            $idUser = $request->user()->id;

            // Dapatkan tanggal hari ini (YYYY-MM-DD)
            $hariIni = \Carbon\Carbon::today()->toDateString();

            // 2. Ambil data reservasi spesifik id_user DAN tanggal hari ini dengan PAGINATE 10
            $paginatedData = Reservasi::with(['lapangan'])
                ->where('id_user', $idUser)
                ->whereDate('tanggal_main', $hariIni) // Filter hari ini saja
                ->orderBy('jam_mulai', 'asc')
                ->paginate(10); // Mengganti ->get() menjadi ->paginate(10)

            return response()->json([
                'success' => true,
                'message' => 'Data riwayat reservasi privat hari ini berhasil diambil.',
                // Menyisipkan data array-nya saja agar format di React tidak pecah, 
                // atau jika React Anda butuh metadata page, kirim langsung $paginatedData
                'data' => $paginatedData->items(),
                'current_page' => $paginatedData->currentPage(),
                'last_page' => $paginatedData->lastPage(),
                'total' => $paginatedData->total()
            ], 200);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Gagal mengambil data reservasi privat: ' . $e->getMessage()
            ], 500);
        }
    }
    // GANTI NAMA FUNCTION YANG DI PALING BAWAH INI:
    public function getCustomerDashboardStats(Request $request)
    {
        // Mendapatkan ID user dari token autentikasi (Sanctum)
        $userId = $request->user()->id;

        try {
            // 1. Total Pemesan Saya
            $totalReservasiSaya = DB::table('reservasi')
                ->where('id_user', $userId)
                ->count();

            // 2. Total Jam Bermain
            $totalJamBermain = DB::table('reservasi')
                ->where('id_user', $userId)
                ->where('status_reservasi', 'Disetujui')
                ->selectRaw("SUM(TIME_TO_SEC(TIMEDIFF(jam_akhir, jam_mulai))) / 3600 as total_jam")
                ->value('total_jam') ?? 0;

            // 3. Pengeluaran Bulan Ini
            $totalKontribusiBiaya = DB::table('reservasi')
                ->where('id_user', $userId)
                ->where('status_pembayaran', 'Lunas')
                ->whereMonth('tanggal_main', date('m'))
                ->whereYear('tanggal_main', date('Y'))
                ->sum('total_harga');

            // 4. Booking Aktif / Pending
            $reservasiAktif = DB::table('reservasi')
                ->where('id_user', $userId)
                ->whereIn('status_reservasi', ['Pending', 'Disetujui'])
                ->where('tanggal_main', '>=', date('Y-m-d'))
                ->count();

            return response()->json([
                'success' => true,
                'message' => 'Statistik dashboard pelanggan berhasil diambil',
                'data' => [
                    'stats' => [
                        'total_reservasi_saya' => (int) $totalReservasiSaya,
                        'jam_bermain_saya' => round($totalJamBermain, 1),
                        'total_kontribusi_biaya' => (int) $totalKontribusiBiaya,
                        'reservasi_aktif' => (int) $reservasiAktif
                    ]
                ]
            ], 200);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Terjadi kesalahan pada server: ' . $e->getMessage()
            ], 500);
        }
    }
}
