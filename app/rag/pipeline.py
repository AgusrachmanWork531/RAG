from app.rag.loader import load_documents
from app.rag.splitter import split_documents
from app.rag.embedder import get_embedding, get_embeddings_batch
from app.rag.vector_store import init_vector_store, add_documents, _client, COLLECTION_NAME
from qdrant_client.models import Filter, FieldCondition, MatchValue
from app.rag.bm25 import build_bm25_index


def _get_existing_ids(source: str) -> set[str]:
    """
    Ambil set dari string ID unik yang sudah ada di Qdrant untuk satu sumber file.
    ID unik dibentuk dari format: "source::page::chunk_index"
    Digunakan untuk menghindari duplikasi saat ingest ulang.
    """
    existing = set()
    # Scroll semua point yang payload source-nya cocok
    results, _ = _client.scroll(
        collection_name=COLLECTION_NAME,
        scroll_filter=Filter(
            must=[FieldCondition(key="source", match=MatchValue(value=source))]
        ),
        limit=10000,  # ambil semua
        with_payload=True,
        with_vectors=False,
    )
    for point in results:
        payload = point.payload or {}
        uid = f"{payload.get('source')}::{payload.get('page')}::{payload.get('chunk_index')}"
        existing.add(uid)
    return existing


def ingest_documents(docs_dir: str) -> dict:
    """
    Pipeline lengkap ingest dokumen ke vector database.

    Alur:
    1. Load dokumen dari folder docs_dir
    2. Split dokumen menjadi chunk
    3. Generate embedding untuk setiap chunk (skip jika duplikat)
    4. Simpan chunk + embedding ke Qdrant

    Returns dict berisi statistik ingest:
    {
        "docs_loaded": int,
        "total_chunks": int,
        "chunks_saved": int,
        "chunks_skipped": int,
        "sources": list[str]
    }

    Raises:
        ValueError  — jika folder docs kosong (dari loader)
        RuntimeError — jika Ollama atau Qdrant tidak bisa dihubungi
    """
    # ── Step 1: Pastikan collection sudah ada ──────────────────────────────
    print("[INGEST] Step 1: Inisialisasi vector store...")
    init_vector_store(vector_dim=768)

    # ── Step 2: Load dokumen ───────────────────────────────────────────────
    print(f"[INGEST] Step 2: Membaca dokumen dari '{docs_dir}'...")
    docs = load_documents(docs_dir)
    print(f"[INGEST]         → {len(docs)} dokumen/halaman terbaca.")

    # ── Step 3: Split menjadi chunk ────────────────────────────────────────
    print("[INGEST] Step 3: Memotong dokumen menjadi chunk...")
    chunks = split_documents(docs)
    print(f"[INGEST]         → {len(chunks)} chunk dihasilkan.")

    # ── Step 4: Embed + simpan ke Qdrant (dengan pengecekan duplikat) ──────
    print("[INGEST] Step 4: Generate embedding dan simpan ke vector database...")

    # Kumpulkan semua source yang perlu di-ingest
    sources = list({c["metadata"]["source"] for c in chunks})

    # Load ID yang sudah ada di Qdrant per source (untuk skip duplikat)
    existing_ids: set[str] = set()
    for src in sources:
        existing_ids |= _get_existing_ids(src)

    chunks_to_save_meta = []
    chunks_to_embed_texts = []
    chunks_skipped = 0

    for chunk in chunks:
        meta = chunk["metadata"]
        uid = f"{meta.get('source')}::{meta.get('page')}::{meta.get('chunk_index')}"

        # Skip jika kombinasi source+page+chunk_index sudah ada di Qdrant
        if uid in existing_ids:
            chunks_skipped += 1
            continue

        # Kumpulkan teks dan metadata untuk di-embed secara batch
        chunks_to_embed_texts.append(chunk["text"])
        chunks_to_save_meta.append(meta)

    # Generate semua embedding sekaligus dalam satu batch GPU call
    chunks_to_save = []
    if chunks_to_embed_texts:
        print(f"[INGEST]         → Menjalankan batch embedding dan tokenisasi BM25 untuk {len(chunks_to_embed_texts)} chunk...")
        # 1. Build BM25 index & Generate Sparse Vectors
        bm25_index = build_bm25_index(chunks_to_embed_texts)
        
        # 2. Generate Dense Vectors
        embeddings = get_embeddings_batch(chunks_to_embed_texts)
        
        for text, meta, embedding in zip(chunks_to_embed_texts, chunks_to_save_meta, embeddings):
            sparse_vector = bm25_index.encode_document(text)
            chunks_to_save.append({
                "text": text,
                "embedding": embedding,
                "sparse_vector": sparse_vector,
                "metadata": meta,
            })

    # Simpan batch ke Qdrant
    chunks_saved = 0
    if chunks_to_save:
        chunks_saved = add_documents(chunks_to_save)

    print(f"[INGEST]         → {chunks_saved} chunk disimpan, {chunks_skipped} chunk dilewati (duplikat).")
    print("[INGEST] Selesai!")

    return {
        "docs_loaded": len(docs),
        "total_chunks": len(chunks),
        "chunks_saved": chunks_saved,
        "chunks_skipped": chunks_skipped,
        "sources": sorted(sources),
    }
