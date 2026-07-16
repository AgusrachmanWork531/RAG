Lanjutkan project Local RAG.

Sekarang buat endpoint utama untuk bertanya ke dokumen menggunakan RAG.

Flow `/ask`:

1. Terima question dari user.
2. Retrieve top_k context dari vector database.
3. Susun prompt yang ketat untuk local LLM.
4. Kirim prompt ke Ollama LLM.
5. Return jawaban + sources.

Prompt rule untuk LLM:

* Jawab hanya berdasarkan context yang diberikan.
* Jika informasi tidak ditemukan dalam context, jawab: "Informasi tersebut tidak ditemukan dalam dokumen."
* Jangan mengarang.
* Jangan menggunakan pengetahuan di luar dokumen.
* Sertakan sumber jika tersedia.

Request:

{
"question": "Apa aturan refund berdasarkan dokumen?",
"top_k": 5
}

Response:

{
"answer": "...",
"sources": [
{
"source": "sop.pdf",
"page": 3,
"chunk_index": 2
}
],
"contexts_used": 5
}

Kebutuhan:

1. Implementasikan endpoint `POST /ask`.
2. Buat prompt builder yang rapi.
3. Deduplicate sources.
4. Jika context kosong, jangan panggil LLM. Langsung return fallback.
5. Tambahkan error handling jika LLM gagal.
6. Pastikan jawaban tidak keluar dari context dokumen.
