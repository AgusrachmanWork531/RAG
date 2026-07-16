from llama_index.core.node_parser import SentenceSplitter
from llama_index.core.schema import Document as LlamaDocument
from app.config import settings


def _build_splitter() -> SentenceSplitter:
    """
    Buat instance SentenceSplitter dengan konfigurasi dari settings.

    Algoritma pemotongan (urutan prioritas):
    1. Pisah berdasarkan paragraf (triple newline)
    2. Jika masih terlalu besar, pisah berdasarkan kalimat (. ! ?)
    3. Jika masih terlalu besar, pisah berdasarkan kata (spasi)
    4. Jika masih terlalu besar, pisah berdasarkan karakter (fallback mutlak)

    Tokenizer: tiktoken cl100k_base (BPE, gratis, offline)
    """
    return SentenceSplitter(
        chunk_size=settings.chunk_size_tokens,
        chunk_overlap=settings.chunk_overlap_tokens,
        tokenizer=_get_tokenizer(),
        paragraph_separator="\n\n\n",
    )


def _get_tokenizer():
    """
    Kembalikan fungsi tokenizer berbasis tiktoken.
    Fungsi ini di-cache oleh Python secara implisit karena dipanggil sekali
    saat modul pertama kali diimpor dalam satu proses uvicorn.
    """
    import tiktoken
    enc = tiktoken.get_encoding(settings.chunk_tokenizer)
    return enc.encode


def split_documents(
    documents: list[dict],
    chunk_size: int | None = None,
    chunk_overlap: int | None = None,
) -> list[dict]:
    """
    Terima list dokumen (output dari load_documents) dan potong setiap dokumen
    menjadi chunk menggunakan LlamaIndex SentenceSplitter.

    Parameter chunk_size dan chunk_overlap diabaikan jika tidak di-pass secara eksplisit;
    nilai diambil dari settings (app/config.py). Parameter ini tetap ada di signature
    untuk menjaga backward-compatibility dengan kode yang mungkin memanggilnya
    dengan argumen tersebut.

    Setiap chunk output memiliki format:
    {
        "text": "...",
        "metadata": {
            "source": "nama_file.pdf",
            "page": 1,
            "file_type": "pdf",
            "chunk_index": 0   # <-- index chunk dalam dokumen yang sama
            # ... semua metadata asli dari dokumen induk ikut disertakan
        }
    }

    Raises ValueError jika documents kosong.
    """
    if not documents:
        raise ValueError("List dokumen kosong. Tidak ada yang perlu di-split.")

    splitter = _build_splitter()
    all_chunks: list[dict] = []

    for doc in documents:
        text = doc.get("text", "")
        metadata = doc.get("metadata", {})

        if not text or not text.strip():
            continue  # abaikan dokumen tanpa teks

        # Bungkus teks ke dalam LlamaDocument agar kompatibel dengan SentenceSplitter
        llama_doc = LlamaDocument(text=text, metadata=metadata)

        # Panggil SentenceSplitter — kembalikan list of TextNode
        nodes = splitter.get_nodes_from_documents([llama_doc])

        for idx, node in enumerate(nodes):
            # Salin metadata dari dokumen induk, tambahkan chunk_index
            chunk_metadata = {**metadata, "chunk_index": idx}
            all_chunks.append({
                "text": node.get_content(),
                "metadata": chunk_metadata,
            })

    return all_chunks
