Lanjutkan project Local RAG.

Sekarang buat pipeline ingest dokumen dari folder `docs/`.

Flow ingest:

1. Load dokumen dari folder `docs/`
2. Split dokumen menjadi chunk
3. Generate embedding untuk setiap chunk
4. Simpan chunk + embedding + metadata ke vector database

Kebutuhan:

1. Implementasikan di `app/rag/pipeline.py`.
2. Buat function `ingest_documents()`.
3. Buat endpoint `POST /ingest`.
4. Response endpoint harus berisi:

   * jumlah dokumen terbaca
   * jumlah chunk
   * jumlah chunk berhasil disimpan
   * daftar source file
5. Tambahkan progress log sederhana.
6. Tambahkan error handling jika:

   * folder docs kosong
   * Ollama belum running
   * vector database belum running
   * embedding gagal
7. Hindari duplicate sederhana berdasarkan kombinasi `source + page + chunk_index`.

Pastikan setelah `/ingest` dijalankan, data dokumen sudah masuk ke vector database.
