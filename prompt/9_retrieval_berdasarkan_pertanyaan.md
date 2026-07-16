Lanjutkan project Local RAG.

Sekarang buat module retrieval untuk mencari chunk dokumen paling relevan berdasarkan pertanyaan user.

Flow retrieval:

1. Terima question dari user.
2. Generate embedding dari question menggunakan embedding model lokal.
3. Cari top_k chunk paling relevan di vector database.
4. Return text chunk dan metadata sumber.

Kebutuhan:

1. Implementasikan di `app/rag/retriever.py`.
2. Buat function `retrieve_context(question: str, top_k: int = 5) -> list[dict]`.
3. Buat endpoint `POST /retrieve`.
4. Request:

{
"question": "Apa isi utama dokumen ini?",
"top_k": 5
}

5. Response:

{
"question": "...",
"contexts": [
{
"text": "...",
"score": 0.87,
"metadata": {
"source": "file.pdf",
"page": 1,
"chunk_index": 0
}
}
]
}

6. Tambahkan validasi jika question kosong.
7. Jika tidak ada context relevan, return array kosong.
8. Jangan panggil LLM dulu. Fokus hanya retrieval.
