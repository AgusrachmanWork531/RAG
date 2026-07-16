import uuid
from qdrant_client import QdrantClient
from qdrant_client.models import (
    Distance,
    VectorParams,
    PointStruct,
    ScoredPoint,
    SparseVectorParams,
    SparseIndexParams,
    SparseVector,
    NamedVector,
    NamedSparseVector,
    Prefetch,
    FusionQuery,
    Fusion,
)
from app.config import settings

# Inisialisasi Qdrant client (singleton — dibuat sekali saat modul diimport)
_client = QdrantClient(host=settings.qdrant_host, port=settings.qdrant_port)
COLLECTION_NAME = settings.vector_collection_name
DENSE_VECTOR_NAME = "dense"
SPARSE_VECTOR_NAME = "sparse"

def init_vector_store(vector_dim: int = 768) -> None:
    """
    Pastikan collection di Qdrant sudah ada.
    Jika belum ada, buat collection baru dengan dimensi vector yang diberikan.
    Jika sudah ada, tidak melakukan apa-apa (idempotent).

    Args:
        vector_dim: Dimensi vector embedding. Default 768 (nomic-embed-text).
                    Sesuaikan jika menggunakan model embedding lain.
    """
    existing_collections = [
        c.name for c in _client.get_collections().collections
    ]
    if COLLECTION_NAME not in existing_collections:
        _client.create_collection(
            collection_name=COLLECTION_NAME,
            vectors_config={
                DENSE_VECTOR_NAME: VectorParams(size=vector_dim, distance=Distance.COSINE),
            },
            sparse_vectors_config={
                SPARSE_VECTOR_NAME: SparseVectorParams(
                    index=SparseIndexParams(on_disk=False)
                ),
            },
        )
        print(f"[INFO] Collection '{COLLECTION_NAME}' berhasil dibuat (dense={vector_dim}d + sparse BM25).")
    else:
        print(f"[INFO] Collection '{COLLECTION_NAME}' sudah ada, skip pembuatan.")

def add_documents(chunks: list[dict]) -> int:
    """
    Simpan list chunk (beserta embedding-nya) ke Qdrant.

    Setiap item dalam chunks harus memiliki format:
    {
        "text": "...",
        "embedding": [0.1, 0.2, ...],   # list[float]
        "metadata": {
            "source": "file.pdf",
            "page": 1,
            "file_type": "pdf",
            "chunk_index": 0
        }
    }

    Returns:
        Jumlah chunk yang berhasil disimpan.

    Raises:
        ValueError jika chunks kosong atau ada chunk tanpa field 'embedding'.
    """
    if not chunks:
        raise ValueError("List chunks kosong, tidak ada yang disimpan.")

    points = []
    for chunk in chunks:
        embedding = chunk.get("embedding")
        sparse_vector = chunk.get("sparse_vector")
        if not embedding or not sparse_vector:
            raise ValueError(
                f"Chunk dari '{chunk.get('metadata', {}).get('source', '?')}' "
                "tidak memiliki field 'embedding' atau 'sparse_vector'. Pastikan keduanya sudah di-generate sebelum add_documents."
            )
        metadata = chunk.get("metadata", {})
        points.append(
            PointStruct(
                id=str(uuid.uuid4()),   # ID unik per chunk
                vector={
                    DENSE_VECTOR_NAME: embedding,           # dense vector dari embedder
                    SPARSE_VECTOR_NAME: sparse_vector,      # SparseVector dari bm25.py
                },
                payload={
                    **metadata,
                    "text": chunk.get("text", ""),
                    "source": metadata.get("source", ""),
                    "page": metadata.get("page", 1),
                    "chunk_index": metadata.get("chunk_index", 0),
                    "file_type": metadata.get("file_type", ""),
                },
            )
        )

    _client.upsert(collection_name=COLLECTION_NAME, points=points)
    return len(points)

def hybrid_search(
    query_dense: list[float],
    query_sparse: SparseVector,
    top_k: int = 20,
) -> list[dict]:
    """
    Cari chunk yang paling relevan berdasarkan hybrid search (dense + sparse).
    """
    response = _client.query_points(
        collection_name=COLLECTION_NAME,
        prefetch=[
            Prefetch(
                query=query_dense,
                using=DENSE_VECTOR_NAME,
                limit=top_k,
            ),
            Prefetch(
                query=query_sparse,
                using=SPARSE_VECTOR_NAME,
                limit=top_k,
            ),
        ],
        query=FusionQuery(fusion=Fusion.RRF),
        limit=top_k,
    )
    results = response.points

    return [
        {
            "text": r.payload.get("text", ""),
            "source": r.payload.get("source", ""),
            "page": r.payload.get("page", 1),
            "chunk_index": r.payload.get("chunk_index", 0),
            "score": round(r.score, 4),
        }
        for r in results
    ]

def get_collection_info() -> dict:
    """
    Kembalikan informasi dasar tentang collection (untuk health check).
    Raises RuntimeError jika Qdrant tidak dapat dihubungi.
    """
    try:
        info = _client.get_collection(COLLECTION_NAME)
        return {
            "collection_name": COLLECTION_NAME,
            "vectors_count": getattr(info, "points_count", getattr(info, "vectors_count", 0)),
            "status": str(info.status),
        }
    except Exception as e:
        raise RuntimeError(f"Tidak dapat mengakses collection Qdrant: {e}")


def list_document_sources() -> list[str]:
    """
    Ambil daftar unik nama file (source) yang sudah tersimpan di Qdrant collection.

    Returns:
        List nama file unik, diurutkan secara alfabetis.
        Mengembalikan list kosong jika collection masih kosong.
    """
    try:
        # Scroll semua points (ambil hanya payload, bukan vector)
        results, _ = _client.scroll(
            collection_name=COLLECTION_NAME,
            limit=10000,
            with_payload=True,
            with_vectors=False,
        )
        sources = {r.payload.get("source", "") for r in results if r.payload}
        sources.discard("")  # Hapus string kosong jika ada
        return sorted(sources)
    except Exception as e:
        raise RuntimeError(f"Gagal membaca daftar dokumen dari Qdrant: {e}")


def delete_chunks_by_source(source: str) -> int:
    """
    Hapus semua chunk dari Qdrant yang memiliki field 'source' == source.

    Args:
        source: Nama file yang chunk-nya ingin dihapus (contoh: "dokumen.pdf").

    Returns:
        Jumlah chunk yang berhasil dihapus.
    """
    from qdrant_client.models import Filter, FieldCondition, MatchValue

    # Hitung dulu berapa chunk yang akan dihapus
    pre_count_results, _ = _client.scroll(
        collection_name=COLLECTION_NAME,
        scroll_filter=Filter(
            must=[FieldCondition(key="source", match=MatchValue(value=source))]
        ),
        limit=10000,
        with_payload=False,
        with_vectors=False,
    )
    count = len(pre_count_results)

    if count == 0:
        return 0

    # Hapus semua chunk dengan filter source
    _client.delete(
        collection_name=COLLECTION_NAME,
        points_selector=Filter(
            must=[FieldCondition(key="source", match=MatchValue(value=source))]
        ),
    )
    return count
