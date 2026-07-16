import logging
from functools import lru_cache
from sentence_transformers import CrossEncoder
from app.config import settings

logger = logging.getLogger(__name__)

@lru_cache(maxsize=1)
def _load_reranker() -> CrossEncoder:
    """
    Muat model CrossEncoder sekali dan simpan di cache (Singleton).
    """
    logger.info(
        f"[Reranker] Memuat model '{settings.reranker_model_name}' ke device '{settings.reranker_device}'..."
    )
    model = CrossEncoder(settings.reranker_model_name, device=settings.reranker_device)
    logger.info("[Reranker] Model berhasil dimuat dan siap digunakan.")
    return model

def rerank(query: str, candidates: list[dict], top_n: int | None = None) -> list[dict]:
    """
    Re-rank list of candidates menggunakan CrossEncoder.
    """
    if not candidates:
        return []
        
    top_n = top_n or settings.reranker_top_n
    
    if not settings.reranker_enabled:
        return candidates[:top_n]
        
    model = _load_reranker()
    
    # Siapkan list pasangan (query, text)
    pairs = [[query, c.get("text", "")] for c in candidates]
    
    # Prediksi skor relevansi
    scores = model.predict(pairs, show_progress_bar=False, convert_to_numpy=True)
    
    # Tambahkan skor rerank ke kandidat
    for i, candidate in enumerate(candidates):
        candidate["rerank_score"] = float(scores[i])
        
    # Sort descending berdasarkan skor rerank
    candidates.sort(key=lambda x: x["rerank_score"], reverse=True)
    
    final_candidates = candidates[:top_n]
    
    logger.debug(f"[Reranker] In: {len(candidates)}, Out: {len(final_candidates)}")
    return final_candidates
