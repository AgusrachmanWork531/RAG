import logging
from functools import lru_cache
from sentence_transformers import SentenceTransformer
from app.config import settings

logger = logging.getLogger(__name__)


@lru_cache(maxsize=1)
def _load_model() -> SentenceTransformer:
    """
    Muat model SentenceTransformer sekali dan simpan di cache (Singleton).

    Fungsi ini menggunakan @lru_cache(maxsize=1) sehingga model hanya
    dimuat dari disk/HuggingFace SEKALI selama proses uvicorn berjalan.
    Pemanggilan kedua dan seterusnya akan mengembalikan objek yang sama
    tanpa biaya loading ulang.

    Model yang dimuat: firqaaa/indo-sentence-bert-base
    Device: cuda (GPU RTX 3060)
    """
    logger.info(
        f"[Embedder] Memuat model '{settings.embed_model_name}' ke device '{settings.embed_device}'..."
    )
    model = SentenceTransformer(settings.embed_model_name, device=settings.embed_device)
    logger.info("[Embedder] Model berhasil dimuat dan siap digunakan.")
    return model


def get_embedding(text: str) -> list[float]:
    """
    Generate satu embedding vector dari satu teks.
    Digunakan saat query retrieval (satu pertanyaan → satu vector).

    Raises:
        ValueError: jika text kosong.
        RuntimeError: jika GPU tidak tersedia saat model dimuat.
    """
    if not text or not text.strip():
        raise ValueError("Text untuk embedding tidak boleh kosong.")

    model = _load_model()
    vector = model.encode(
        text,
        batch_size=1,
        normalize_embeddings=settings.embed_normalize,
        show_progress_bar=False,
    )
    return vector.tolist()


def get_embeddings_batch(texts: list[str]) -> list[list[float]]:
    """
    Generate embedding vector untuk list teks secara batch (paralel GPU).
    Digunakan saat ingest dokumen untuk efisiensi tinggi.

    Memproses semua teks dalam satu atau beberapa batch GPU sesuai
    dengan settings.embed_batch_size. Jauh lebih cepat daripada
    memanggil get_embedding() satu per satu dalam loop.

    Args:
        texts: List teks yang akan di-embed. Tidak boleh kosong.

    Returns:
        List vektor embedding, urutan sama dengan urutan input texts.

    Raises:
        ValueError: jika texts kosong.
        RuntimeError: jika GPU tidak tersedia saat model dimuat.
    """
    if not texts:
        raise ValueError("List texts untuk batch embedding tidak boleh kosong.")

    model = _load_model()
    vectors = model.encode(
        texts,
        batch_size=settings.embed_batch_size,
        normalize_embeddings=settings.embed_normalize,
        show_progress_bar=True,   # tampilkan progress bar saat ingest banyak chunk
        convert_to_numpy=True,
    )
    return [v.tolist() for v in vectors]
