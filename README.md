# Yuriana です - Tahap 1 dengan Firebase (semua dari browser HP)

1. console.firebase.google.com: buat project (paket gratis Spark cukup).
2. Authentication > Get started > aktifkan Email/Password.
3. Firestore Database > Create database (production mode). Tab Rules: ganti isinya dengan isi firestore.rules, lalu Publish.
4. Project settings > Your apps > ikon Web </>: daftarkan app, catat apiKey, authDomain, projectId, appId.
5. GitHub: buat repository, Add file > Upload files, pilih semua file (ekstrak ZIP dulu), Commit.
6. Vercel: import repo, isi Environment Variables FB_API_KEY, FB_AUTH_DOMAIN, FB_PROJECT_ID, FB_APP_ID (tanpa tanda kutip), Deploy.
7. Firebase > Authentication > Settings > Authorized domains: tambahkan domain Vercel-mu.
8. Buka alamatnya di Chrome, menu > Tambahkan ke layar utama.
