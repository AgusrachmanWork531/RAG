Lanjutkan project Local RAG.

Sekarang tambahkan fitur upload dokumen lewat API.

Kebutuhan:

1. Buat endpoint `POST /upload`.
2. Support file:

   * `.pdf`
   * `.txt`
   * `.md`
3. Simpan file ke folder `docs/`.
4. Validasi file extension.
5. Tolak file kosong.
6. Jika nama file sama, tambahkan timestamp agar tidak overwrite.
7. Response:

{
"message": "File uploaded successfully",
"filename": "...",
"path": "docs/..."
}

8. Setelah upload, user bisa menjalankan `/ingest`.
9. Jangan otomatis ingest setelah upload, kecuali dibuat optional dengan query parameter `auto_ingest=true`.

Tambahkan dokumentasi endpoint di README.
