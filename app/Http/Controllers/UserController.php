<?php

namespace App\Http\Controllers;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Exception;
use Illuminate\Validation\ValidationException;
class UserController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    
    public function index(Request $request)
{
    // 1. Mulai query dasar (ambil data terbaru)
    $query = User::latest();

    // 2. Logika Pencarian Global di Database (ID, Nama, Username, No HP)
    if ($request->has('search') && $request->search != '') {
        $search = $request->search;
        $query->where(function($q) use ($search) {
            $q->where('id', 'like', "%{$search}%")
              ->orWhere('nama_lengkap', 'like', "%{$search}%")
              ->orWhere('username', 'like', "%{$search}%")
              ->orWhere('no_hp', 'like', "%{$search}%");
        });
    }

    // 3. Logika Filter Role di Database
    if ($request->has('role') && $request->role != 'Semua') {
        $query->where('role', $request->role);
    }

    // 4. Hitung total riil untuk statistik card (Opsional namun direkomendasikan)
    // Ini agar angka di Card Statistik tetap akurat menghitung total keseluruhan isi DB
    $total_admin = User::where('role', 'admin')->count();
    $total_pelanggan = User::where('role', 'pelanggan')->count();

    // 5. Eksekusi pagination (Meringankan query & membatasi tampilan)
    $users = $query->paginate(10);

    return response()->json([
        'success' => true,
        'message' => 'Berhasil mengambil data user.',
        'total_admin' => $total_admin,
        'total_pelanggan' => $total_pelanggan,
        'data'    => $users
    ], 200);
}

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        //
    }
    public function listAllUsers() {
    $users = User::select('id', 'nama_lengkap', 'username')->get();
    return response()->json([
        'success' => true,
        'data' => $users
    ]);
}
    /**
     * Method Proses Otentikasi Login API untuk React
     */
    public function login(Request $request)
    {
        // 1. Validasi Input Request
        $validator = Validator::make($request->all(), [
            'username' => 'required|string',
            'password' => 'required|string',
        ], [
            'username.required' => 'Username tidak boleh kosong.',
            'password.required' => 'Password tidak boleh kosong.',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validasi gagal.',
                'errors'  => $validator->errors()
            ], 422);
        }

        try {
            // 2. Cari User Berdasarkan Username
            $user = User::where('username', $request->username)->first();

            // 3. Verifikasi Keberadaan User dan Kecocokan Password
            // Menggunakan password_verify bawaan PHP (atau Hash::check) karena password di DB sudah ter-hash
            if (!$user || !password_verify($request->password, $user->password)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Username atau password yang Anda masukkan salah.'
                ], 401); // Status 401 Unauthorized
            }

            // 4. Generate Token Keamanan Menggunakan Laravel Sanctum
            // Token diberi nama sesuai role-nya (misal: 'token-admin' atau 'token-pelanggan')
            $token = $user->createToken('token-' . $user->role)->plainTextToken;

            // 5. Kembalikan Respons Sukses Berserta Data User & Token ke React
            return response()->json([
                'success' => true,
                'message' => 'Login berhasil! Selamat datang, ' . $user->nama_lengkap,
                'token'   => $token,
                'user'    => [
                    'id'           => $user->id,
                    'username'     => $user->username,
                    'nama_lengkap' => $user->nama_lengkap,
                    'role'         => $user->role,
                    'email'        => $user->email,
                ]
            ], 200);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Terjadi kesalahan sistem saat mencoba login.',
                'error'   => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        // 1. Validasi Input Data
        $validator = Validator::make($request->all(), [
            'username'     => 'required|string|alpha_num|max:50|unique:users,username',
            'password'     => 'required|string|min:6',
            'role'         => 'required|in:admin,pelanggan',
            'nama_lengkap' => 'required|string|max:255',
            'email'        => 'nullable|email|unique:users,email|max:255', // opsional tapi unik jika diisi
            'alamat'       => 'nullable|string',
            'no_hp'        => 'nullable|string|max:15',
        ], [
            // Custom pesan error jika validasi gagal
            'username.required' => 'Username wajib diisi.',
            'username.unique'   => 'Username sudah digunakan, cari nama lain.',
            'username.alpha_num'=> 'Username hanya boleh berisi huruf dan angka.',
            'password.required' => 'Password wajib diisi.',
            'password.min'      => 'Password minimal harus 6 karakter.',
            'role.required'     => 'Role wajib dipilih.',
            'nama_lengkap.required' => 'Nama lengkap wajib diisi.',
            'email.email'       => 'Format email tidak valid.',
            'email.unique'      => 'Email sudah terdaftar.',
        ]);

        // 2. Jika Validasi Gagal, Kembalikan Error ke React
        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validasi gagal',
                'errors'  => $validator->errors()
            ], 422); // Status code 422 Unprocessable Entity
        }

        try {
            // 3. Simpan ke Database
            // Password otomatis di-hash berkat casts 'password' => 'hashed' di Model User
            $user = User::create([
                'username'     => $request->username,
                'password'     => $request->password, 
                'role'         => $request->role,
                'nama_lengkap' => $request->nama_lengkap,
                'email'        => $request->email,
                'alamat'       => $request->alamat,
                'no_hp'        => $request->no_hp,
            ]);

            // 4. Kembalikan Respons Sukses
            return response()->json([
                'success' => true,
                'message' => 'Akun baru berhasil didaftarkan!',
                'data'    => [
                    'id'           => $user->id,
                    'username'     => $user->username,
                    'role'         => $user->role,
                    'nama_lengkap' => $user->nama_lengkap,
                    'email'        => $user->email,
                ]
            ], 201); // Status code 201 Created

        } catch (\Exception $e) {
            // Jika ada error internal server database
            return response()->json([
                'success' => false,
                'message' => 'Terjadi kesalahan sistem saat menyimpan data.',
                'error'   => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Display the specified resource.
     */
    /**
     * 1. AMBIL DATA 1 USER BERDASARKAN ID (Untuk isi Form Edit di React)
     */
    public function show($id)
    {
        try {
            // Cari user berdasarkan ID yang dikirim dari URL React
            $user = User::find($id);

            // Jika user tidak ditemukan di database
            if (!$user) {
                return response()->json([
                    'success' => false,
                    'message' => 'User tidak ditemukan.'
                ], 404);
            }

            // Jika ketemu, kembalikan data 1 user tersebut berbentuk JSON
            return response()->json([
                'success' => true,
                'message' => 'Berhasil mengambil detail data pengguna.',
                'data'    => $user
            ], 200);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Terjadi kesalahan pada server.',
                'error'   => $e->getMessage()
            ], 500);
        }
    }
    public function showProfil(Request $request)
{
    try {
        // Mengambil data user yang sedang aktif berdasarkan token login
        $user = $request->user();

        // Antisipasi jika user tidak ditemukan/tidak sah
        if (!$user) {
            return response()->json([
                'success' => false,
                'message' => 'Pengguna tidak ditemukan atau sesi telah berakhir.'
            ], 401);
        }

        // Mengembalikan data profil milik pengguna itu sendiri
        return response()->json([
            'success' => true,
            'message' => 'Berhasil mengambil detail data profil Anda.',
            'data'    => $user
        ], 200);

    } catch (\Exception $e) {
        return response()->json([
            'success' => false,
            'message' => 'Terjadi kesalahan pada server.',
            'error'   => $e->getMessage()
        ], 500);
    }
}
    /**
     * 2. SIMPAN PERUBAHAN DATA USER (Saat tombol "Simpan" di klik di React)
     */
    /**
     * SIMPAN PERUBAHAN DATA USER (Mencegah Duplicate Username & Email)
     */
    public function update(Request $request, $id)
    {
        try {
            // 1. Cari user yang mau di-update
            $user = User::find($id);

            if (!$user) {
                return response()->json([
                    'success' => false,
                    'message' => 'User tidak ditemukan.'
                ], 404);
            }

            // 2. Validasi Anti-Duplicate (Paling Penting)
            $validatedData = $request->validate([
                'nama_lengkap' => 'required|string|max:255',
                
                // Cek unik, tapi abaikan ID user ini sendiri agar kalau tidak diganti tidak dianggap duplikat
                'username'     => 'required|string|max:255|unique:users,username,' . $id,
                'email'        => 'nullable|email|unique:users,email,' . $id,
                
                'no_hp'        => 'nullable|string',
                'alamat'       => 'nullable|string',
                'role'         => 'required|in:admin,pelanggan',
                'password'     => 'nullable|string|min:6', 
            ], [
                // Custom pesan error bahasa Indonesia (Opsional, agar lebih user-friendly)
                'username.unique' => 'Username sudah digunakan oleh pengguna lain.',
                'email.unique'    => 'Alamat email sudah terdaftar oleh pengguna lain.',
            ]);

            // 3. Logika untuk Password
            if ($request->filled('password')) {
                $validatedData['password'] = bcrypt($request->password);
            } else {
                unset($validatedData['password']); // Jangan update password jika kolom kosong
            }

            // 4. Eksekusi Update ke Database
            $user->update($validatedData);

            return response()->json([
                'success' => true,
                'message' => 'Data pengguna berhasil diperbarui.',
                'data'    => $user
            ], 200);

        } catch (\Illuminate\Validation\ValidationException $e) {
            // Tangkap jika validasi unique/required gagal, kirim status 422 ke React
            return response()->json([
                'success' => false,
                'message' => 'Validasi gagal, data duplikat atau tidak sesuai.',
                'errors'  => $e->errors() // Berisi detail kolom mana yang error
            ], 422);

        } catch (\Exception $e) {
            // Tangkap jika ada error database/sistem lainnya
            return response()->json([
                'success' => false,
                'message' => 'Gagal memperbarui data pengguna.',
                'error'   => $e->getMessage()
            ], 500);
        }
    }
    public function updateProfil(Request $request)
{
    try {
        // 1. Ambil data user yang sedang login berdasarkan Token
        $user = $request->user();

        if (!$user) {
            return response()->json([
                'success' => false,
                'message' => 'Pengguna tidak ditemukan atau sesi telah berakhir.'
            ], 401);
        }

        // Ambil ID dari token aktif untuk pengecekan anti-duplicate (Abaikan ID sendiri)
        $id = $user->id;

        // 2. Validasi Data Masukan (Tanpa input 'role' demi keamanan)
        $validatedData = $request->validate([
            'nama_lengkap' => 'required|string|max:255',
            'username'     => 'required|string|max:255|unique:users,username,' . $id,
            'email'        => 'nullable|email|unique:users,email,' . $id,
            'no_hp'        => 'nullable|string',
            'alamat'       => 'nullable|string',
            'password'     => 'nullable|string|min:6', 
        ], [
            'username.unique' => 'Username sudah digunakan oleh pengguna lain.',
            'email.unique'    => 'Alamat email sudah terdaftar oleh pengguna lain.',
            'password.min'    => 'Password minimal harus 6 karakter.',
        ]);

        // 3. Logika untuk Penggantian Password
        if ($request->filled('password')) {
            $validatedData['password'] = bcrypt($request->password);
        } else {
            unset($validatedData['password']); // Jangan update password jika kolom kosong
        }

        // 4. Eksekusi Update ke Database
        $user->update($validatedData);

        return response()->json([
            'success' => true,
            'message' => 'Profil Anda berhasil diperbarui.',
            'data'    => $user
        ], 200);

    } catch (ValidationException $e) {
        // Tangkap jika validasi unique/required gagal (Kirim 422 ke React)
        return response()->json([
            'success' => false,
            'message' => 'Validasi gagal, data duplikat atau tidak sesuai.',
            'errors'  => $e->errors()
        ], 422);

    } catch (\Exception $e) {
        // Tangkap jika ada error sistem/database lainnya
        return response()->json([
            'success' => false,
            'message' => 'Gagal memperbarui profil Anda.',
            'error'   => $e->getMessage()
        ], 500);
    }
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
    

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        //
    }
}
