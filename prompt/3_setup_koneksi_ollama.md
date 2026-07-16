Lanjutkan project Local RAG yang sudah dibuat.

Sekarang buat module untuk koneksi ke Ollama.

Kebutuhan:

1. Buat file `app/rag/generator.py`.
2. Buat class atau function untuk mengirim prompt ke Ollama.
3. Gunakan endpoint lokal Ollama: `http://localhost:11434/api/generate`.
4. Model default ambil dari environment variable `OLLAMA_LLM_MODEL`.
5. Jika env tidak ada, gunakan default `qwen2.5:7b`.
6. Buat function `generate_answer(prompt: str) -> str`.
7. Tambahkan error handling jika Ollama belum running.
8. Tambahkan timeout request.
9. Buat endpoint test `/test-llm` untuk memastikan model lokal bisa menjawab.

Tambahkan juga contoh `.env.example`:

OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_LLM_MODEL=qwen2.5:7b
OLLAMA_EMBED_MODEL=nomic-embed-text

Pastikan tidak menggunakan OpenAI API atau cloud API lain.
