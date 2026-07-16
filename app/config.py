from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "Local RAG API"
    app_version: str = "0.1.0"

    # Vector DB Settings (Qdrant)
    qdrant_host: str = "localhost"
    qdrant_port: int = 6333
    vector_collection_name: str = "local_rag_docs"

    # Ollama Settings
    ollama_base_url: str = "http://localhost:11434"
    ollama_llm_model: str = "qwen2.5:7b"
    ollama_embed_model: str = "nomic-embed-text"

    # RAG Quality Settings
    # Chunk dengan score cosine similarity di bawah nilai ini akan diabaikan
    rag_score_threshold: float = 0.1

    # Maksimum total karakter dari semua context yang dikirim ke LLM
    # Mencegah prompt token overflow. Default: 6000 karakter (~1500 token)
    max_context_chars: int = 6000

    # Chunking Settings (LlamaIndex SentenceSplitter)
    chunk_size_tokens: int = 512     # Ukuran maksimum setiap chunk dalam satuan Token
    chunk_overlap_tokens: int = 64   # Overlap antar chunk dalam satuan Token
    chunk_tokenizer: str = "cl100k_base"  # Nama tokenizer tiktoken yang digunakan

    # Embedding Settings (SentenceTransformers / HuggingFace)
    embed_model_name: str = "firqaaa/indo-sentence-bert-base"
    embed_device: str = "cuda"        # "cuda" untuk GPU, "cpu" untuk fallback
    embed_batch_size: int = 32        # Batch size inferensi GPU
    embed_normalize: bool = True      # Normalisasi vektor untuk cosine similarity

    # Hybrid Search & Re-Ranker Settings
    hybrid_dense_weight: float = 0.7          # Bobot semantic/dense (α). BM25 = 1 - α = 0.3
    hybrid_candidate_k: int = 20              # Jumlah kandidat dari Qdrant sebelum re-ranking
    reranker_model_name: str = "BAAI/bge-reranker-v2-m3"
    reranker_device: str = "cuda"             # "cuda" atau "cpu"
    reranker_top_n: int = 5                   # Jumlah hasil final setelah re-ranking
    reranker_enabled: bool = True             # Toggle untuk disable re-ranker jika troubleshoot

    # PDF Extraction Settings
    pdf_ocr_enabled: bool = True
    pdf_ocr_lang: str = 'ind+eng'
    pdf_ocr_min_text_chars: int = 30
    pdf_table_extraction_enabled: bool = True

    # Backward-compat alias
    @property
    def llm_model(self) -> str:
        return self.ollama_llm_model

    @property
    def embedding_model(self) -> str:
        return self.ollama_embed_model

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8")


settings = Settings()
