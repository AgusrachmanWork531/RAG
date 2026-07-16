import logging
import re
from rank_bm25 import BM25Okapi
from qdrant_client.models import SparseVector

logger = logging.getLogger(__name__)

def tokenize(text: str) -> list[str]:
    """
    Tokenize teks untuk BM25.
    1. Lowercase
    2. Hapus karakter selain huruf/angka/spasi
    3. Split whitespace
    4. Hapus token dengan panjang < 2
    """
    text = text.lower()
    text = re.sub(r'[^a-z0-9\s]', ' ', text)
    tokens = text.split()
    return [t for t in tokens if len(t) >= 2]


class BM25Index:
    def __init__(self, corpus: list[str]):
        tokenized_corpus = [tokenize(text) for text in corpus]
        self._bm25 = BM25Okapi(tokenized_corpus)
        
        # Build vocabulary mapping token -> integer id
        self._vocab: dict[str, int] = {}
        for tokens in tokenized_corpus:
            for t in tokens:
                if t not in self._vocab:
                    self._vocab[t] = len(self._vocab)
                    
        logger.info(f"[BM25] Index initialized with {len(corpus)} documents, vocab size: {len(self._vocab)}.")

    def encode(self, text: str) -> SparseVector:
        """
        Ubah text (query) menjadi SparseVector berdasarkan vocab dan IDF corpus saat ini.
        Untuk Qdrant, kita butuh id (indices) dan TF-IDF score (values).
        Karena query biasanya singkat, kita gunakan frekuensi kata dalam query dikalikan IDF-nya di corpus.
        """
        tokens = tokenize(text)
        
        # Hitung frekuensi (TF) dalam query
        tf = {}
        for t in tokens:
            tf[t] = tf.get(t, 0) + 1
            
        indices = []
        values = []
        
        for t, count in tf.items():
            if t in self._vocab and t in self._bm25.idf:
                token_id = self._vocab[t]
                # tf-idf approximation untuk sparse vector
                score = count * self._bm25.idf[t]
                if score > 0:
                    indices.append(token_id)
                    values.append(score)
                    
        return SparseVector(indices=indices, values=values)
        
    def encode_document(self, text: str) -> SparseVector:
        """
        Sama dengan encode, bisa dipanggil untuk ingest.
        """
        return self.encode(text)

def build_bm25_index(texts: list[str]) -> BM25Index:
    return BM25Index(texts)
