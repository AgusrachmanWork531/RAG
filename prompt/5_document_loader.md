Lanjutkan project Local RAG.

Sekarang buat document loader untuk membaca file dari folder `docs/`.

Support format:

* PDF
* TXT
* Markdown / MD

Kebutuhan:

1. Implementasikan di `app/rag/loader.py`.
2. Buat function `load_documents(directory_path: str) -> list[dict]`.
3. Setiap dokumen harus menghasilkan data dengan format:

{
"text": "...",
"metadata": {
"source": "nama_file.pdf",
"page": 1,
"file_type": "pdf"
}
}

4. Untuk PDF, gunakan PyMuPDF dan simpan metadata page.
5. Untuk TXT dan MD, baca sebagai plain text.
6. Abaikan file yang tidak didukung.
7. Tambahkan error handling jika folder kosong atau file gagal dibaca.
8. Buat endpoint `/load-docs` untuk mengetes jumlah dokumen yang berhasil dibaca.

Jangan lakukan embedding dulu. Fokus hanya membaca dan menormalisasi dokumen.
