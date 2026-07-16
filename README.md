# Local RAG System

Sistem Retrieval-Augmented Generation (RAG) lokal untuk bertanya ke dokumen pribadi. Proyek ini berisi backend FastAPI, vector database Qdrant, LLM lokal via Ollama, embedding lokal berbasis SentenceTransformers, hybrid search dense + BM25 sparse, reranker, OCR PDF, upload dokumen, riwayat chat, dan frontend Next.js.

Semua proses utama berjalan di mesin sendiri. Dokumen tidak dikirim ke layanan cloud eksternal.

---

## Requirement

### Software

| Komponen | Versi disarankan | Fungsi |
|---|---:|---|
| Python | 3.10+ / 3.11 disarankan | Backend FastAPI dan pipeline RAG |
| Node.js | 20+ | Frontend Next.js |
| npm | 10+ | Dependency frontend |
| Docker + Docker Compose | Latest stable | Menjalankan Qdrant dan opsional backend |
| Ollama | Latest stable | Menjalankan LLM lokal qwen2.5:7b |
| Tesseract OCR | Latest stable | OCR PDF hasil scan |
| Ghostscript | Latest stable | Dibutuhkan Camelot untuk ekstraksi tabel PDF |

### Spesifikasi Device

| Level | CPU | RAM | GPU/VRAM | Cocok untuk |
|---|---|---:|---:|---|
| Minimum | 4 core | 16 GB | CPU-only bisa, tapi lambat | Demo kecil dan dokumen sedikit |
| Recommended | 6-8 core | 24-32 GB | NVIDIA GPU 8-12 GB VRAM | Ingest lebih cepat, embedding dan reranker nyaman |
| Ideal | 8+ core | 32 GB+ | NVIDIA GPU 12 GB+ VRAM | Dokumen besar dan eksperimen model |

Catatan:

- Default kode memakai EMBED_DEVICE=cuda dan RERANKER_DEVICE=cuda. Jika tidak punya GPU NVIDIA, ubah ke cpu di .env.
- qwen2.5:7b membutuhkan beberapa GB disk dan RAM. CPU bisa menjalankan, tetapi respons lebih lambat.
- Saat pertama kali memakai embedding/reranker, sentence-transformers akan mengunduh model dari HuggingFace.

---

## Arsitektur RAG

    Frontend Next.js
          |
          | HTTP
          v
    FastAPI Backend
          |-- /upload, /ingest, /retrieve, /ask, /documents
          |-- /conversations untuk history chat
          |
          +--> SQLite: storage/history.db
          |
          +--> RAG Pipeline
                  |
                  +--> Qdrant: dense vector + sparse BM25
                  |
                  +--> Ollama: qwen2.5:7b untuk generate jawaban

### Flow Ingest Dokumen

    File upload / folder docs/
            |
            v
    Loader
    - PDF: pypdf text extraction
    - OCR fallback: PyMuPDF + Tesseract
    - Table extraction: Camelot
    - TXT/MD: plain text reader
            |
            v
    Splitter
    - LlamaIndex SentenceSplitter
    - chunk_size: 512 token
    - overlap: 64 token
            |
            v
    Embedding + Sparse Index
    - Dense embedding: firqaaa/indo-sentence-bert-base
    - Sparse vector: BM25 tokenization
            |
            v
    Qdrant
    - named vector: dense
    - named sparse vector: sparse
    - metadata: source, page, file_type, chunk_index

Pipeline ingest melakukan deduplikasi berdasarkan source::page::chunk_index, sehingga menjalankan /ingest berulang tidak langsung menggandakan chunk yang sama.

### Flow Tanya Jawab Lengkap

    User question
        |
        v
    POST /ask
        |
        v
    Retriever
    1. Validasi pertanyaan
    2. Generate dense embedding pertanyaan
    3. Generate sparse query BM25
    4. Hybrid search ke Qdrant memakai RRF fusion
    5. Filter score dengan RAG_SCORE_THRESHOLD
    6. Re-rank kandidat memakai BAAI/bge-reranker-v2-m3
        |
        v
    Context final top_k
        |
        v
    Prompt Builder
    - Gabungkan konteks + sumber + pertanyaan
    - Batasi context dengan MAX_CONTEXT_CHARS
    - Instruksi agar jawaban hanya dari dokumen
        |
        v
    Ollama Generator: qwen2.5:7b
        |
        v
    Response: answer, sources, contexts_used, confidence
        |
        v
    SQLite History jika conversation_id diberikan

Jika tidak ada konteks relevan, sistem langsung menjawab:

    Informasi tersebut tidak ditemukan dalam dokumen.

---

## Model yang Digunakan

### 1. LLM Generator: qwen2.5:7b

Digunakan untuk menghasilkan jawaban akhir dari konteks dokumen.

Kenapa dipakai:

- Cukup kuat untuk instruksi RAG dan tanya jawab dokumen.
- Ukuran 7B masih realistis dijalankan lokal dengan Ollama.
- Mendukung bahasa Indonesia dengan kualitas yang layak.
- Lebih ringan dibanding model 14B/32B untuk laptop atau PC lokal.

Konfigurasi:

    OLLAMA_BASE_URL=http://localhost:11434
    OLLAMA_LLM_MODEL=qwen2.5:7b

### 2. Dense Embedding: firqaaa/indo-sentence-bert-base

Digunakan untuk mengubah dokumen dan pertanyaan menjadi vektor 768 dimensi.

Kenapa dipakai:

- Cocok untuk representasi kalimat bahasa Indonesia.
- Berjalan lokal melalui sentence-transformers.
- Lebih sesuai dengan dokumen Indonesia dibanding embedding umum yang tidak spesifik bahasa.
- Dimensi 768 cocok dengan konfigurasi collection Qdrant pada proyek ini.

Konfigurasi:

    EMBED_MODEL_NAME=firqaaa/indo-sentence-bert-base
    EMBED_DEVICE=cuda
    EMBED_BATCH_SIZE=32
    EMBED_NORMALIZE=true

Gunakan EMBED_DEVICE=cpu jika tidak memakai GPU.

### 3. Sparse Retrieval: BM25

BM25 dipakai untuk menangkap kecocokan keyword literal, seperti istilah teknis, nama, nomor, dan frasa persis. Hasil BM25 digabung dengan dense vector search melalui Qdrant RRF fusion.

### 4. Reranker: BAAI/bge-reranker-v2-m3

Digunakan untuk mengurutkan ulang kandidat hasil hybrid search agar konteks paling relevan berada di atas.

Kenapa dipakai:

- Cross-encoder biasanya lebih akurat menilai pasangan query dan dokumen.
- Mendukung multilingual, cocok untuk dokumen Indonesia dan Inggris.
- Meningkatkan kualitas konteks sebelum dikirim ke LLM.

Konfigurasi:

    RERANKER_MODEL_NAME=BAAI/bge-reranker-v2-m3
    RERANKER_DEVICE=cuda
    RERANKER_ENABLED=true
    RERANKER_TOP_N=5

Gunakan RERANKER_DEVICE=cpu atau RERANKER_ENABLED=false untuk perangkat rendah atau troubleshooting.

---

## Package yang Digunakan

### Backend Python

| Package | Penjelasan |
|---|---|
| fastapi | Framework REST API |
| uvicorn[standard] | ASGI server untuk FastAPI |
| pydantic, pydantic-settings | Validasi request dan konfigurasi .env |
| qdrant-client | Operasi collection, insert, search, delete vector di Qdrant |
| sentence-transformers | Menjalankan embedding model dan reranker |
| torch | Backend komputasi model ML |
| rank-bm25 | Membuat sparse vector BM25 |
| llama-index-core | SentenceSplitter untuk chunking dokumen |
| tiktoken | Tokenizer untuk chunk berbasis token |
| PyMuPDF | Render halaman PDF untuk OCR |
| pypdf | Ekstraksi teks dan metadata PDF |
| camelot-py | Ekstraksi tabel dari PDF |
| pytesseract, Pillow | OCR halaman PDF scan |
| tabulate | Konversi tabel ke Markdown |
| httpx | HTTP client untuk request ke Ollama |
| python-multipart | Upload file di FastAPI |
| sqlmodel, aiosqlite | SQLite async untuk riwayat chat |

### Frontend Next.js

| Package | Penjelasan |
|---|---|
| next, react, react-dom | Framework dan runtime frontend |
| zustand | State management chat, dokumen, knowledge base |
| lucide-react | Icon UI |
| react-markdown, remark-gfm, rehype-highlight | Render jawaban Markdown dan code highlight |
| @base-ui/react, shadcn, class-variance-authority, clsx, tailwind-merge | Komponen dan styling UI |
| sonner | Toast notification |
| date-fns | Format tanggal |
| react-hook-form | Form handling |

---

## Setup dan Instalasi

### 1. Clone Project

    git clone <repo-url>
    cd rag

### 2. Install Dependency Sistem

Ubuntu/Debian:

    sudo apt update
    sudo apt install -y python3-venv python3-pip docker.io docker-compose-plugin ghostscript tesseract-ocr tesseract-ocr-ind tesseract-ocr-eng

Pastikan Docker aktif:

    docker --version
    docker compose version

### 3. Install dan Jalankan Ollama

    curl -fsSL https://ollama.com/install.sh | sh
    ollama serve

Di terminal lain:

    ollama pull qwen2.5:7b

### 4. Siapkan Environment

    cp .env.example .env

Contoh .env yang disarankan:

    APP_NAME=Local_RAG_API

    QDRANT_HOST=localhost
    QDRANT_PORT=6333
    VECTOR_COLLECTION_NAME=local_rag_docs

    OLLAMA_BASE_URL=http://localhost:11434
    OLLAMA_LLM_MODEL=qwen2.5:7b

    RAG_SCORE_THRESHOLD=0.1
    MAX_CONTEXT_CHARS=6000

    CHUNK_SIZE_TOKENS=512
    CHUNK_OVERLAP_TOKENS=64
    CHUNK_TOKENIZER=cl100k_base

    EMBED_MODEL_NAME=firqaaa/indo-sentence-bert-base
    EMBED_DEVICE=cuda
    EMBED_BATCH_SIZE=32
    EMBED_NORMALIZE=true

    HYBRID_CANDIDATE_K=20
    RERANKER_MODEL_NAME=BAAI/bge-reranker-v2-m3
    RERANKER_DEVICE=cuda
    RERANKER_TOP_N=5
    RERANKER_ENABLED=true

    PDF_OCR_ENABLED=true
    PDF_OCR_LANG=ind+eng
    PDF_OCR_MIN_TEXT_CHARS=30
    PDF_TABLE_EXTRACTION_ENABLED=true

Untuk CPU-only:

    EMBED_DEVICE=cpu
    RERANKER_DEVICE=cpu

### 5. Jalankan Otomatis dengan run.sh

    chmod +x run.sh
    ./run.sh

Script ini akan:

1. Membuat atau mengaktifkan virtual environment Python.
2. Install dependency backend dari requirements.txt.
3. Mengecek Ollama dan model.
4. Menjalankan Qdrant via Docker Compose.
5. Install dependency frontend jika node_modules belum ada.
6. Menjalankan frontend di http://localhost:3000.
7. Menjalankan FastAPI di http://localhost:8000.

Akses:

- Frontend: http://localhost:3000
- Swagger API: http://localhost:8000/docs
- Health check: http://localhost:8000/health

### 6. Setup Manual Backend

    python3 -m venv venv
    source venv/bin/activate
    pip install -r requirements.txt

    docker compose up -d qdrant
    uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

### 7. Setup Manual Frontend

    cd frontend
    cp .env.example .env.local
    npm install
    npm run dev -- --hostname 0.0.0.0 --port 3000

Isi frontend/.env.local:

    NEXT_PUBLIC_API_URL=http://localhost:8000

### 8. Jalankan dengan Docker Compose

    docker compose up --build

Catatan: service app di Docker Compose tetap mengakses Ollama di host melalui http://host.docker.internal:11434.

---

## Testing Flow

### Cek Service

    curl http://localhost:8000/health

Expected:

    status ok, message Service is healthy

### Cek LLM

    curl http://localhost:8000/test-llm

### Cek Embedding

    curl -X POST http://localhost:8000/test-embedding

Endpoint ini menerima body JSON berisi field text. Expected dimension untuk model default adalah 768.

### Upload Dokumen

    curl -X POST http://localhost:8000/upload?auto_ingest=true -F file=@/path/to/dokumen.pdf

Format yang didukung: .pdf, .txt, .md.

### Ingest Manual

    curl -X POST http://localhost:8000/ingest

### Retrieve Context

    curl -X POST http://localhost:8000/retrieve

Endpoint ini menerima body JSON berisi question dan top_k.

### Ask Full RAG

    curl -X POST http://localhost:8000/ask

Endpoint ini menerima body JSON berisi question, top_k, dan opsional conversation_id.

---

## Fitur

| Fitur | Penjelasan |
|---|---|
| Chat RAG | Bertanya ke dokumen dan mendapat jawaban berbasis konteks |
| Source citation | Response menyertakan sumber file, halaman, dan chunk |
| Upload dokumen | Upload .pdf, .txt, .md melalui API/frontend |
| Auto ingest | Upload bisa langsung memicu ingest dengan auto_ingest=true |
| PDF text extraction | Membaca teks PDF dengan pypdf |
| OCR PDF scan | Halaman minim teks dirender dan dibaca dengan Tesseract |
| Table extraction | Tabel PDF dibaca dengan Camelot dan disimpan sebagai Markdown |
| Token-based chunking | Dokumen dipotong dengan SentenceSplitter berbasis token |
| Hybrid search | Menggabungkan semantic dense search dan keyword BM25 sparse search |
| RRF fusion | Qdrant menggabungkan hasil dense dan sparse dengan Reciprocal Rank Fusion |
| Reranking | Kandidat konteks diurutkan ulang memakai cross-encoder reranker |
| Score threshold | Context dengan skor rendah dibuang sebelum generation |
| Context truncation | Total konteks dibatasi agar prompt tidak terlalu panjang |
| Fallback answer | Jika konteks tidak ditemukan, LLM tidak dipanggil dan sistem menjawab fallback |
| Dedup ingest | Re-ingest file yang sama tidak menggandakan chunk lama |
| List dokumen | Endpoint /documents menampilkan source yang sudah masuk Qdrant |
| Delete dokumen | Endpoint delete menghapus file dan chunk terkait dari Qdrant |
| Riwayat percakapan | Conversation dan message disimpan di SQLite |
| Pin rename delete chat | Backend menyediakan CRUD conversation |
| Frontend web | UI chat Next.js dengan composer, source panel, upload dialog, dan state management |
| Swagger docs | Dokumentasi endpoint otomatis di /docs |

---

## Endpoint Utama

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | /health | Health check backend |
| GET | /test-llm | Tes koneksi Ollama dan LLM |
| POST | /test-embedding | Tes model embedding |
| GET | /load-docs | Cek dokumen yang bisa dibaca dari docs/ |
| GET | /test-split | Tes chunking dokumen |
| GET | /vector-health | Cek Qdrant collection |
| POST | /upload | Upload dokumen |
| POST | /ingest | Jalankan pipeline ingest |
| POST | /retrieve | Ambil konteks relevan |
| POST | /ask | Jalankan full RAG |
| GET | /documents | List dokumen di vector database |
| DELETE | /documents/{filename} | Hapus dokumen dan chunk |
| GET | /conversations | List riwayat chat |
| POST | /conversations | Buat conversation |
| GET | /conversations/{id} | Detail conversation dan messages |
| PATCH | /conversations/{id} | Rename atau pin conversation |
| DELETE | /conversations/{id} | Hapus conversation |
| POST | /conversations/{id}/messages | Tambah message manual |

---

## Struktur Project

    rag/
    |-- app/
    |   |-- api/
    |   |   |-- routes.py             # Endpoint RAG upload document management
    |   |   +-- history_routes.py     # Endpoint conversation history
    |   |-- db/
    |   |   |-- database.py           # SQLite async engine
    |   |   +-- models.py             # SQLModel Conversation dan Message
    |   |-- rag/
    |   |   |-- bm25.py               # Sparse BM25 vector
    |   |   |-- embedder.py           # Dense embedding SentenceTransformer
    |   |   |-- generator.py          # Prompt builder + Ollama generate
    |   |   |-- loader.py             # Loader PDF TXT MD OCR table extraction
    |   |   |-- pipeline.py           # Orkestrasi ingest
    |   |   |-- reranker.py           # CrossEncoder reranking
    |   |   |-- retriever.py          # Hybrid retrieval dan rerank
    |   |   |-- splitter.py           # Token-based chunking
    |   |   +-- vector_store.py       # Qdrant dense sparse operations
    |   |-- schemas/
    |   |   |-- conversation.py       # Schema history
    |   |   +-- request.py            # Schema request RAG
    |   |-- config.py                 # Settings dari environment
    |   +-- main.py                   # FastAPI entry point
    |-- docs/                         # Dokumen sumber
    |-- frontend/                     # Next.js frontend
    |-- storage/
    |   |-- history.db                # SQLite chat history
    |   +-- qdrant/                   # Data Qdrant persisten
    |-- Dockerfile
    |-- docker-compose.yml
    |-- requirements.txt
    +-- run.sh

---

## Troubleshooting

### Ollama tidak terhubung

    ollama serve
    curl http://localhost:11434/
    ollama list
    ollama pull qwen2.5:7b

### Qdrant tidak berjalan

    docker compose up -d qdrant
    curl http://localhost:6333/readyz

### GPU tidak tersedia

Ubah .env:

    EMBED_DEVICE=cpu
    RERANKER_DEVICE=cpu

Jika tetap berat, nonaktifkan reranker:

    RERANKER_ENABLED=false

### Dimensi embedding mismatch

Jika mengganti embedding model, hapus collection lama agar Qdrant dibuat ulang:

    curl -X DELETE http://localhost:6333/collections/local_rag_docs
    curl -X POST http://localhost:8000/ingest

### OCR atau tabel PDF gagal

Pastikan dependency sistem ada:

    tesseract --version
    gs --version

Nonaktifkan sementara jika perlu:

    PDF_OCR_ENABLED=false
    PDF_TABLE_EXTRACTION_ENABLED=false

---

## Batasan Saat Ini

| Batasan | Keterangan |
|---|---|
| Single collection | Semua dokumen masuk ke satu collection Qdrant |
| Belum ada auth | API belum dilindungi login/API key |
| Tidak streaming | Jawaban LLM dikembalikan setelah selesai |
| Upload size belum dibatasi | Belum ada limit ukuran file eksplisit |
| BM25 index per batch | Sparse vocab dibangun dari batch ingest/query saat ini |
| Frontend knowledge base masih lokal | Struktur knowledge base UI sudah ada, tetapi backend masih memakai collection default |

---

## Improvement Berikutnya

| Improvement | Manfaat |
|---|---|
| Authentication | Aman jika diakses jaringan lokal/tim |
| Streaming response | UX chat lebih cepat terasa |
| Multi collection per knowledge base | Pisahkan dokumen per topik atau user |
| Metadata filtering | Filter berdasarkan file, tanggal, tag, atau knowledge base |
| Persistent global BM25 vocab | Sparse search lebih konsisten lintas batch |
| Evaluation dataset | Ukur akurasi retrieval dan jawaban |
| Background job ingest | Upload besar tidak memblokir request |
