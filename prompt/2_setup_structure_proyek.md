Buatkan struktur project awal untuk aplikasi Local RAG menggunakan Python FastAPI.

Stack:

* Python FastAPI
* Ollama sebagai local LLM runner
* Qdrant atau ChromaDB sebagai vector database
* PyMuPDF untuk membaca PDF
* Support file `.pdf`, `.txt`, dan `.md`

Buat struktur folder seperti ini:

rag/
├── app/
│   ├── main.py
│   ├── config.py
│   ├── api/
│   │   └── routes.py
│   ├── rag/
│   │   ├── loader.py
│   │   ├── splitter.py
│   │   ├── embedder.py
│   │   ├── vector_store.py
│   │   ├── retriever.py
│   │   ├── generator.py
│   │   └── pipeline.py
│   └── schemas/
│       └── request.py
├── docs/
├── storage/
├── requirements.txt
├── .env.example
└── README.md

Tugas:

1. Buat semua file awal.
2. Buat FastAPI app di `main.py`.
3. Buat route health check `/health`.
4. Buat config untuk membaca environment variable.
5. Isi `requirements.txt`.
6. Isi README dengan cara menjalankan project.

Jangan implementasi RAG dulu. Fokus hanya setup project yang clean dan siap dikembangkan.
