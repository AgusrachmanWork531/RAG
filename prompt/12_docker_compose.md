Lanjutkan project Local RAG.

Sekarang buat setup Docker Compose untuk menjalankan service pendukung.

Kebutuhan:

1. Buat `Dockerfile` untuk FastAPI app.
2. Buat `docker-compose.yml`.
3. Service minimal:

   * app FastAPI
   * qdrant jika menggunakan Qdrant
4. Ollama boleh diasumsikan berjalan di host machine, bukan container.
5. Pastikan app bisa mengakses Ollama dari Docker menggunakan host.docker.internal jika diperlukan.
6. Tambahkan environment variable:

   * OLLAMA_BASE_URL
   * OLLAMA_LLM_MODEL
   * OLLAMA_EMBED_MODEL
   * VECTOR_COLLECTION_NAME
7. Mount folder:

   * `./docs:/app/docs`
   * `./storage:/app/storage`
8. Tambahkan README cara menjalankan:

docker compose up --build

9. Tambahkan catatan bahwa Ollama harus running dan model harus sudah di-pull sebelumnya.

Jangan ubah logic utama RAG, hanya tambahkan deployment setup.
