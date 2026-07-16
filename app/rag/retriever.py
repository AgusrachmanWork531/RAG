import logging
from app.rag.embedder import get_embedding
from app.rag.bm25 import build_bm25_index
from app.rag.vector_store import hybrid_search
from app.rag.reranker import rerank
from app.config import settings

logger = logging.getLogger(__name__)


def retrieve_context(question: str, top_k: int | None = None) -> list[dict]:
    """
    Cari chunk dokumen paling relevan berdasarkan pertanyaan user.

    Alur:
    1. Validasi question tidak kosong.
    2. Generate embedding dense & sparse dari question.
    3. Cari chunk relevan di Qdrant menggunakan hybrid search (RRF).
    4. Filter chunk dengan score di bawah RAG_SCORE_THRESHOLD.
    5. Re-rank hasil menggunakan CrossEncoder.
    6. Kembalikan list chunk dengan format yang sudah disepakati.

    Args:
        question: Pertanyaan dari user. Tidak boleh kosong.
        top_k: Jumlah final chunk yang dikembalikan setelah re-rank.

    Returns:
        list[dict] dengan format setiap item:
        {
            "text": "...",
            "score": 0.87,  # Rerank score jika reranker aktif
            "metadata": {
                "source": "file.pdf",
                "page": 1,
                "chunk_index": 0
            }
        }
        Mengembalikan list kosong jika tidak ada hasil yang lolos threshold.

    Raises:
        ValueError  — jika question kosong / hanya whitespace.
        RuntimeError — jika Qdrant / model gagal diakses.
    """
    # Validasi input
    if not question or not question.strip():
        raise ValueError("Question tidak boleh kosong.")

    candidate_k = settings.hybrid_candidate_k
    final_top_k = top_k if top_k is not None else settings.reranker_top_n

    # Step A: Embed pertanyaan → vector query dense
    query_dense = get_embedding(question)

    # Step B: Tokenize pertanyaan → vector query sparse (BM25)
    bm25_idx = build_bm25_index([question])
    query_sparse = bm25_idx.encode(question)

    # Step C: Cari chunk relevan di Qdrant (Hybrid Search)
    raw_results = hybrid_search(
        query_dense=query_dense,
        query_sparse=query_sparse,
        top_k=candidate_k
    )

    # Step D: Terapkan score threshold filter awal dari Qdrant
    candidates = []
    threshold = settings.rag_score_threshold
    skipped = 0

    for result in raw_results:
        score = result.get("score", 0.0)
        if score < threshold:
            skipped += 1
            continue
        candidates.append({
            "text": result.get("text", ""),
            "score": score,
            "metadata": {
                "source": result.get("source", ""),
                "page": result.get("page", 1),
                "chunk_index": result.get("chunk_index", 0),
            },
        })

    if skipped > 0:
        logger.info(
            f"[Retriever] {skipped} chunk dibuang karena hybrid score < {threshold}. "
            f"{len(candidates)} chunk lolos ke tahap reranking."
        )

    # Step E: Re-ranking
    if not candidates:
        return []

    reranked_candidates = rerank(query=question, candidates=candidates, top_n=final_top_k)

    # Update format untuk output akhir (gunakan rerank_score sebagai score utama)
    final_results = []
    for c in reranked_candidates:
        score = c.get("rerank_score", c.get("score", 0.0))
        final_results.append({
            "text": c.get("text", ""),
            "score": score,
            "metadata": c.get("metadata", {}),
        })

    return final_results
