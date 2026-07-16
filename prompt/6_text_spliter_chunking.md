Lanjutkan project Local RAG.

Sekarang buat text splitter untuk memotong dokumen menjadi chunk.

Kebutuhan:

1. Implementasikan di `app/rag/splitter.py`.
2. Buat function `split_documents(documents: list[dict], chunk_size: int = 800, chunk_overlap: int = 150) -> list[dict]`.
3. Setiap chunk harus memiliki struktur:

{
"text": "...",
"metadata": {
"source": "nama_file.pdf",
"page": 1,
"chunk_index": 0
}
}

4. Chunk tidak boleh kosong.
5. Pertahankan metadata original.
6. Tambahkan `chunk_index`.
7. Pastikan overlap bekerja agar konteks tidak putus.
8. Buat endpoint `/test-split` untuk membaca dokumen dari folder `docs/`, lalu mengembalikan jumlah chunk dan sample chunk pertama.

Fokus hanya chunking, belum perlu simpan ke vector database.
