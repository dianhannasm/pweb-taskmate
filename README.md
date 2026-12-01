# TaskMate

TaskMate adalah aplikasi manajemen tugas sederhana untuk membantu pengguna mengatur aktivitas sehari-hari. Pengguna dapat menambahkan, melihat, mengubah, menghapus, dan mengelola status penyelesaian tugas.

Proyek ini merupakan pengembangan dari tugas Week 10 (Backend) yang dilanjutkan pada Week 14 dengan mengintegrasikan React sebagai frontend ke backend Express dan database Neon PostgreSQL.

## Fitur

- Menampilkan daftar tugas.
- Menambahkan tugas beserta tanggal tenggat.
- Mengubah informasi tugas.
- Menghapus tugas.
- Mengubah status tugas menjadi aktif atau selesai.
- Memfilter tugas berdasarkan status.
- Menampilkan jumlah seluruh tugas, tugas selesai, dan tugas tersisa.
- Menyimpan data ke database Neon PostgreSQL.
- Memperbarui daftar tugas setelah operasi berhasil.
- Tampilan responsif.

## Teknologi yang Digunakan

**Frontend**
- React
- Vite
- Tailwind CSS
- Fetch API

**Backend**
- Node.js
- Express.js
- Prisma ORM

**Database**
- Neon PostgreSQL

## Struktur Proyek

```text
taskmate/
├── frontend/
├── src/
│   ├── controllers/
│   ├── generated/
│   ├── lib/
│   ├── routes/
│   ├── app.js
│   └── index.js
├── prisma/
├── public/
├── screenshots/
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## Cara Instalasi dan Menjalankan

### 1. Clone Repository

```bash
git clone https://github.com/dianhannasm/pweb-backend.git
cd pweb-backend
```

### 2. Konfigurasi Environment Variable

Buat file `.env` di direktori utama berdasarkan `.env.example`, kemudian isi dengan connection string Neon milik sendiri.

```env
DATABASE_URL="YOUR_NEON_POOLED_CONNECTION_STRING"
DIRECT_URL="YOUR_NEON_DIRECT_CONNECTION_STRING"
```

Jangan mengunggah file `.env` ke GitHub karena berisi informasi kredensial database.

### 3. Instalasi Backend

Jalankan dari direktori utama:

```bash
npm install
```

### 4. Instalasi Frontend

Masuk ke direktori frontend:

```bash
cd frontend
npm install
```

### 5. Menjalankan Aplikasi

Backend dan frontend dijalankan melalui dua terminal berbeda.

**Terminal 1 – Backend**

Dari direktori utama:

```bash
npm run dev
```

Backend berjalan di `http://localhost:3000`.

**Terminal 2 – Frontend**

Dari direktori `frontend`:

```bash
npm run dev
```

Frontend dapat diakses melalui `http://localhost:5173`.

## API Endpoint

Frontend berkomunikasi dengan backend menggunakan Fetch API melalui endpoint berikut:

| Metode | Endpoint | Keterangan |
|---|---|---|
| GET | `/api/tasks` | Menampilkan seluruh tugas |
| POST | `/api/tasks` | Menambahkan tugas |
| PUT | `/api/tasks/:id` | Mengubah tugas |
| DELETE | `/api/tasks/:id` | Menghapus tugas |

## Database

TaskMate menggunakan Neon PostgreSQL sebagai tempat penyimpanan data tugas dengan bantuan Prisma ORM.

Model `Task` memiliki atribut:

| Atribut | Tipe Data | Keterangan |
|---|---|---|
| id | Int | ID unik tugas |
| title | String | Judul tugas |
| dueDate | DateTime | Tanggal tenggat tugas |
| completed | Boolean | Status penyelesaian tugas |
| createdAt | DateTime | Waktu pembuatan tugas |

## Dokumentasi Screenshot

Screenshot berikut menunjukkan proses pengelolaan tugas pada aplikasi dan perubahan data pada database Neon.

### 1. Kondisi Awal

**Kondisi awal – localhost**

![Kondisi awal localhost](screenshots/kondisi-awal-localhost.png)

**Kondisi awal – Neon**

![Kondisi awal Neon](screenshots/kondisi-awal-neon.png)

### 2. Create (Menambahkan Tugas)

**Create – localhost**

![Create localhost](screenshots/create-localhost.png)

**Create – Neon**

![Create Neon](screenshots/create-neon.png)

### 3. Update (Mengubah Tugas)

**Update – localhost**

![Update localhost](screenshots/update-localhost.png)

**Update informasi – localhost**

![Update info localhost](screenshots/update-info-localhost.png)

**Update – Neon**

![Update Neon](screenshots/update-neon.png)

### 4. Delete (Menghapus Tugas)

**Konfirmasi penghapusan – localhost**

![Delete warning localhost](screenshots/delete-warn-localhost.png)

**Delete – Neon**

![Delete Neon](screenshots/delete-neon.png)

**Delete – localhost**

![Delete localhost](screenshots/delete-localhost.png)

## Pengujian

Pengujian dilakukan untuk memastikan fitur aplikasi berjalan dengan baik, meliputi:

- Menambahkan tugas baru.
- Mengubah informasi tugas.
- Menghapus tugas.
- Memastikan perubahan data tersimpan di Neon PostgreSQL.
- Memuat ulang halaman untuk memeriksa persistensi data.

## Pengembang

Proyek ini dibuat sebagai bagian dari tugas mata kuliah Pemrograman Web, pengembangan Week 10 Backend dan Week 14 Frontend.

GitHub: [dianhannasm](https://github.com/dianhannasm)