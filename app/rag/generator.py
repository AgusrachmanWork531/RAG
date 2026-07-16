import logging
import httpx
from app.config import settings

logger = logging.getLogger(__name__)

OLLAMA_BASE_URL = settings.ollama_base_url
LLM_MODEL = settings.llm_model
REQUEST_TIMEOUT = 120


def _truncate_contexts(contexts: list[dict], max_chars: int) -> list[dict]:
    """
    Potong contexts agar total karakter tidak melebihi max_chars.
    Context awal (score tinggi) diprioritaskan — hanya context terakhir yang dipotong.

    Args:
        contexts: List context dari retriever, sudah diurutkan score tertinggi dulu.
        max_chars: Batas total karakter (dari settings.max_context_chars).

    Returns:
        List context yang sudah dipotong.
    """
    truncated = []
    total = 0
    for ctx in contexts:
        text = ctx.get("text", "")
        if total + len(text) <= max_chars:
            truncated.append(ctx)
            total += len(text)
        else:
            # Sisipkan sebagian teks yang masih muat
            remaining = max_chars - total
            if remaining > 50:  # Minimum 50 karakter agar masih bermakna
                partial_ctx = dict(ctx)
                partial_ctx["text"] = text[:remaining] + "..."
                truncated.append(partial_ctx)
            logger.warning(
                f"[Generator] Context dari '{ctx.get('metadata', {}).get('source', '?')}' "
                f"dipotong. Total chars sebelum: {total + len(text)}, batas: {max_chars}."
            )
            break
    return truncated


def build_rag_prompt(question: str, contexts: list[dict]) -> str:
    """
    Susun prompt yang ketat untuk LLM berdasarkan konteks yang ditemukan dari dokumen.
    Context akan dipotong jika melebihi settings.max_context_chars.

    Args:
        question: Pertanyaan dari user.
        contexts: List dict dari retrieve_context().

    Returns:
        String prompt lengkap siap dikirim ke LLM.
    """
    # Terapkan batas panjang context
    contexts = _truncate_contexts(contexts, max_chars=settings.max_context_chars)

    # Bangun bagian konteks — setiap context diberi nomor dan sumber
    context_blocks = []
    for i, ctx in enumerate(contexts, start=1):
        meta = ctx.get("metadata", {})
        source = meta.get("source", "unknown")
        page = meta.get("page", "-")
        text = ctx.get("text", "").strip()
        context_blocks.append(
            f"[Konteks {i}] (Sumber: {source}, Halaman: {page})\n{text}"
        )

    context_section = "\n\n".join(context_blocks)

    prompt = f"""Kamu adalah asisten yang hanya menjawab berdasarkan konteks dokumen yang diberikan.

ATURAN WAJIB:
1. Jawab HANYA berdasarkan konteks di bawah ini.
2. Jika jawaban tidak tersedia dalam konteks, jawab dengan tepat: "Informasi tersebut tidak ditemukan dalam dokumen."
3. JANGAN mengarang, JANGAN menambahkan informasi dari luar dokumen.
4. Gunakan bahasa yang jelas dan ringkas.
5. Jika ada sumber yang relevan, sebutkan sumbernya (nama file dan halaman).

=== KONTEKS DOKUMEN ===
{context_section}

=== PERTANYAAN ===
{question}

=== JAWABAN ==="""

    return prompt


def generate_answer(prompt: str) -> str:
    """
    Kirim prompt ke Ollama dan kembalikan jawaban sebagai string.
    Raises RuntimeError jika Ollama tidak dapat dihubungi.
    """
    url = f"{OLLAMA_BASE_URL}/api/generate"
    payload = {
        "model": LLM_MODEL,
        "prompt": prompt,
        "stream": False,
    }

    try:
        response = httpx.post(url, json=payload, timeout=REQUEST_TIMEOUT)
        response.raise_for_status()
        data = response.json()
        return data.get("response", "").strip()

    except httpx.ConnectError:
        raise RuntimeError(
            f"Tidak dapat terhubung ke Ollama di {OLLAMA_BASE_URL}. "
            "Pastikan Ollama sudah running (`ollama serve`)."
        )
    except httpx.TimeoutException:
        raise RuntimeError(
            f"Request ke Ollama timeout setelah {REQUEST_TIMEOUT} detik. "
            "Coba gunakan model yang lebih kecil atau naikkan REQUEST_TIMEOUT."
        )
    except httpx.HTTPStatusError as e:
        raise RuntimeError(
            f"Ollama mengembalikan HTTP error {e.response.status_code}: {e.response.text}"
        )
