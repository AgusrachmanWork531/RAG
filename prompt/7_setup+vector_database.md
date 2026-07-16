Lanjutkan project Local RAG.

Sekarang buat vector store untuk menyimpan embedding dokumen.

Gunakan salah satu:

* Qdrant jika cocok untuk production local
* ChromaDB jika lebih sederhana untuk MVP

Rekomendasi: gunakan Qdrant dengan Docker atau ChromaDB local persistence jika ingin paling sederhana.

Kebutuhan:

1. Implementasikan di `app/rag/vector_store.py`.
2. Buat function:

   * `init_vector_store()`
   * `add_documents(chunks: list[dict])`
   * `search_documents(query_embedding: list[float], top_k: int = 5)`
3. Setiap chunk yang disimpan harus menyimpan:

   * text
   * source
   * page
   * chunk_index
4. Collection name ambil dari env `VECTOR_COLLECTION_NAME`.
5. Jika env tidak ada, gunakan `local_rag_docs`.
6. Pastikan vector dimension mengikuti hasil embedding model.
7. Buat endpoint `/vector-health` untuk mengecek vector database siap digunakan.

Jangan membuat flow ask dulu. Fokus pada setup vector database.
