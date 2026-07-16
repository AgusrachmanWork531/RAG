Lanjutkan project Local RAG.

Sekarang review project Local RAG yang sudah dibuat dan berikan improvement agar lebih production-ready.

Fokus improvement:

1. Struktur kode lebih modular.
2. Config lebih rapi.
3. Logging.
4. Error response konsisten.
5. Validasi request.
6. Deduplication dokumen.
7. Metadata source lebih jelas.
8. Batasi panjang context agar prompt tidak terlalu besar.
9. Tambahkan fallback jika hasil retrieval score terlalu rendah.
10. Tambahkan simple evaluation dataset.

Tambahkan fitur:

1. Score threshold pada retrieval.
2. Max context length sebelum dikirim ke LLM.
3. Response field `confidence` sederhana berdasarkan score retrieval.
4. Endpoint `GET /documents` untuk listing dokumen yang sudah tersedia.
5. Endpoint `DELETE /documents/{filename}` untuk menghapus dokumen dan chunk terkait jika memungkinkan.

Jangan membuat fitur terlalu kompleks. Fokus agar MVP lebih stabil, aman, dan mudah dikembangkan.
