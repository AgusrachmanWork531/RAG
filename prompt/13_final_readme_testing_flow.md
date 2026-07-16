Lanjutkan project Local RAG.

Sekarang rapikan README dan buat testing flow lengkap.

README harus berisi:

1. Deskripsi project.
2. Arsitektur singkat Local RAG.
3. Prasyarat:

   * Python
   * Ollama
   * Model LLM lokal
   * Embedding model lokal
   * Docker optional
4. Cara pull model:

ollama pull qwen2.5:7b
ollama pull nomic-embed-text

5. Cara install dependency.
6. Cara menjalankan FastAPI.
7. Cara menjalankan vector database jika pakai Qdrant.
8. Testing endpoint berurutan:

   * GET /health
   * POST /test-llm
   * POST /test-embedding
   * POST /upload
   * POST /ingest
   * POST /retrieve
   * POST /ask
9. Contoh curl untuk setiap endpoint.
10. Troubleshooting:

* Ollama belum running
* model belum di-pull
* vector database belum running
* dokumen kosong
* embedding dimension mismatch

11. Batasan MVP.
12. Next improvement:

* reranker
* hybrid search
* metadata filtering
* multi collection
* auth
* UI web
* evaluation dataset

Pastikan README bisa dipakai developer lain untuk menjalankan project dari nol.
