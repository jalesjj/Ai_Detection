# Design Spec: Guest Landing Page & Interactive "How AI Detection Works"

## Intent & Why
Memisahkan pengalaman **Guest Mode** dari **Logged-in User** secara penuh lewat route dan halaman terpisah, sehingga pengunjung yang belum login melihat halaman landing bersih (tanpa sidebar) yang berisi alat **Essay Text Detection** diikuti panduan interaktif **How AI Detection Works** (terinspirasi dari GPTZero) bergaya **Playful Rounded Neo-Brutalism**.

## Goals & Non-Goals
**Goals:**
- Route `/` khusus untuk Guest (`GuestLanding.vue`) tanpa `<Sidebar />`, dengan top navbar dan lebar penuh yang rapi di tengah.
- Route `/dashboard` khusus untuk user yang sudah login (`Home.vue`) dengan `<Sidebar />` seperti sekarang.
- Auto-redirect: user yang sudah login saat membuka `/` diarahkan ke `/dashboard`; guest yang membuka `/dashboard`, `/riwayat`, atau `/admin/models` diarahkan ke `/`. Setelah login sukses → redirect ke `/dashboard`; setelah logout → redirect ke `/`.
- Komponen deteksi esai (`EssayDetector.vue`) diekstrak agar dipakai ulang di `GuestLanding.vue` dan `Home.vue` tanpa duplikasi logika.
- Section interaktif `HowItWorks.vue` di bawah `EssayDetector` pada `GuestLanding.vue`, bergaya **Playful Rounded Neo-Brutalism** (`#FFFDF5`, border `2px solid #111111`, hard shadow `4px 4px 0 #111111`, `#B5F279` lime untuk Human, `#FF7E5F` coral untuk AI, `#A792F5` ungu untuk threshold).

**Non-Goals:**
- Tidak mengubah endpoint backend atau logika model deteksi AI.
- Tidak menambahkan fitur baru pada halaman `Riwayat` atau `AdminModels`.

## Approaches Considered
1. **Pendekatan A — Conditional Layout di `App.vue` + `<HowItWorks v-if="!loggedIn" />` di `Home.vue`**
   - *Trade-off*: Nol duplikasi kode, tetapi URL `/` sama untuk guest dan user login.
2. **Pendekatan B — Route & Halaman Terpisah (`/` untuk `GuestLanding.vue`, `/dashboard` untuk `Home.vue`) [Dipilih]**
   - *Trade-off*: Perlu mengekstrak `EssayDetector` dan menyesuaikan route guard + link `Sidebar.vue`, tetapi pemisahan antara landing page publik dan workspace user login jauh lebih tegas dan mudah dikembangkan ke depannya.

## Design Details

### 1. Routing & Layout (`router/index.js`, `App.vue`, `Sidebar.vue`)
- `/` → `GuestLanding.vue` (`meta: { guestOnly: true }`): jika sudah login, redirect ke `/dashboard`.
- `/dashboard` → `Home.vue` (`meta: { requiresAuth: true }`).
- `/riwayat` → `Riwayat.vue` (`meta: { requiresAuth: true }`).
- `/admin/models` → `AdminModels.vue` (`meta: { requiresAuth: true, requiresAdmin: true }`).
- Di `App.vue`: `<Sidebar v-if="loggedIn" />`. Saat `!loggedIn`, `.main-content` memakai class `.guest-layout` (full width, tanpa margin sidebar, container konten terpusat).
- Di `Sidebar.vue`: link "Deteksi Teks" diarahkan ke `/dashboard`.

### 2. Ekstraksi `EssayDetector`
- Memindahkan form input teks/file, tombol analisis, error box, dan daftar hasil deteksi (`HasilDeteksi`, `model-grid`, `FiturStilometri`) ke komponen `Frontend/src/components/EssayDetector/`.
- `Home.vue` (dashboard) merender header + `<EssayDetector />`.
- `GuestLanding.vue` merender header + `<EssayDetector />` + `<HowItWorks />`.

### 3. Komponen Interaktif `HowItWorks` (Neo-Brutalism)
Struktur 5 bagian di bawah card Essay Text Detection:
1. **Intro Header**: Judul bold *"How AI Detection Works"*, subjudul *"An interactive walkthrough of the principles behind AI detection—from raw text to classification."*, dan indikator *"Scroll to explore ↓"*.
2. **Step 1 — The Raw Data**: Layout 2 kolom (kiri: kanvas SVG/HTML berisi titik-titik acak Human `#B5F279` & AI `#FF7E5F` dengan beberapa kartu cuplikan teks; kanan: kartu penjelasan STEP 1 + legend).
3. **Step 2 — Inside One Sample**: Layout 2 kolom (kiri: kartu interaktif menampilkan *Sample Text* → *Tokenization* berupa pil token berwarna pastel → *Model Output* vektor angka `[ 0.82 -0.31 ... ]`; kanan: kartu penjelasan STEP 2 + callout box *Tokens*).
4. **Step 3 — Distributions**: Layout 2 kolom (kiri: visualisasi titik-titik yang sudah mengelompok menjadi dua klaster Human di kiri & AI di kanan dengan area overlap di tengah; kanan: kartu penjelasan STEP 3).
5. **Step 4 — The Decision Boundary**: Layout 2 kolom (kiri: SVG dua kurva lonceng + titik data + garis batas vertikal `#A792F5` yang bisa digeser via drag atau slider di bawahnya, lengkap dengan panel live **Accuracy %**, **False Positive Rate**, **False Negative Rate**, dan titik salah klasifikasi yang otomatis berubah warna merah; kanan: kartu penjelasan STEP 4).

*Catatan bahasa*: Copy menggunakan bahasa Inggris agar konsisten dengan seluruh UI AiDetector (`Essay Text Detection`, `Analyze Text`, `Guest Mode`, dll). Responsif di mobile (`<= 768px`, 2 kolom otomatis stack menjadi 1 kolom).
