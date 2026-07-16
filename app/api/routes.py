import os
import shutil
import json
from datetime import datetime
from fastapi import APIRouter, HTTPException, UploadFile, File, Query, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.db.database import get_session
from app.db.models import Conversation, Message
from app.schemas.conversation import AddMessageRequest, SourceReferenceSchema
from app.rag.generator import generate_answer, build_rag_prompt
from app.rag.embedder import get_embedding
from app.rag.loader import load_documents
from app.rag.splitter import split_documents
from app.rag.vector_store import init_vector_store, get_collection_info, list_document_sources, delete_chunks_by_source
from app.rag.pipeline import ingest_documents
from app.rag.retriever import retrieve_context
from app.schemas.request import EmbeddingRequest, RetrieveRequest, AskRAGRequest

router = APIRouter()

DOCS_DIR = os.path.join(os.path.dirname(__file__), "..", "..", "docs")
DOCS_DIR = os.path.abspath(DOCS_DIR)

# Jawaban fallback jika tidak ada context yang ditemukan
FALLBACK_ANSWER = "Informasi tersebut tidak ditemukan dalam dokumen."

ALLOWED_EXTENSIONS = {".pdf", ".txt", ".md"}


@router.get("/health")
async def health_check():
    return {"status": "ok", "message": "Service is healthy"}


@router.get("/test-llm")
async def test_llm():
    test_prompt = "Jawab dengan singkat: apa itu RAG dalam konteks AI?"
    try:
        answer = generate_answer(test_prompt)
        return {"status": "ok", "answer": answer}
    except RuntimeError as e:
        raise HTTPException(status_code=503, detail=str(e))


@router.post("/test-embedding")
async def test_embedding(body: EmbeddingRequest):
    try:
        embedding = get_embedding(body.text)
        return {"embedding_dimension": len(embedding)}
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))
    except RuntimeError as e:
        raise HTTPException(status_code=503, detail=str(e))


@router.get("/load-docs")
async def load_docs():
    try:
        docs = load_documents(DOCS_DIR)
        sources = list({d["metadata"]["source"] for d in docs})
        return {
            "status": "ok",
            "total_chunks": len(docs),
            "files_loaded": sorted(sources),
        }
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error tidak terduga: {str(e)}")


@router.get("/test-split")
async def test_split():
    try:
        docs = load_documents(DOCS_DIR)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    try:
        chunks = split_documents(docs)
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))
    sample = chunks[0] if chunks else None
    return {"status": "ok", "total_chunks": len(chunks), "sample_chunk": sample}


@router.get("/vector-health")
async def vector_health():
    try:
        init_vector_store(vector_dim=768)
        info = get_collection_info()
        return {"status": "ok", "vector_store": info}
    except RuntimeError as e:
        raise HTTPException(status_code=503, detail=str(e))


@router.post("/ingest")
async def ingest():
    try:
        result = ingest_documents(DOCS_DIR)
        return {"status": "ok", **result}
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except RuntimeError as e:
        raise HTTPException(status_code=503, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error tidak terduga: {str(e)}")


@router.post("/retrieve")
async def retrieve(body: RetrieveRequest):
    try:
        contexts = retrieve_context(question=body.question, top_k=body.top_k)
        return {"question": body.question, "contexts": contexts}
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))
    except RuntimeError as e:
        raise HTTPException(status_code=503, detail=str(e))


@router.post("/ask")
async def ask(body: AskRAGRequest, session: AsyncSession = Depends(get_session)):
    """
    Endpoint utama RAG: terima pertanyaan, cari context relevan dari vector DB,
    bangun prompt ketat, kirim ke LLM, kembalikan jawaban + sources.

    Jika tidak ada context yang ditemukan, kembalikan fallback langsung
    tanpa memanggil LLM.

    Request body:
        { "question": "...", "top_k": 5 }

    Response:
        { "answer": "...", "sources": [...], "contexts_used": N }
    """
    # Step 1: Retrieve context dari vector DB
    try:
        contexts = retrieve_context(question=body.question, top_k=body.top_k)
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))
    except RuntimeError as e:
        raise HTTPException(status_code=503, detail=str(e))

    # Step 2: Fallback jika tidak ada context — JANGAN panggil LLM
    if not contexts:
        return {
            "answer": FALLBACK_ANSWER,
            "sources": [],
            "contexts_used": 0,
        }

    # Step 3: Build prompt dari context yang ditemukan
    prompt = build_rag_prompt(question=body.question, contexts=contexts)

    # Step 4: Generate jawaban via LLM
    try:
        answer = generate_answer(prompt)
    except RuntimeError as e:
        raise HTTPException(status_code=503, detail=str(e))

    # Step 5: Deduplicate sources — satu sumber hanya muncul sekali
    seen = set()
    sources = []
    for ctx in contexts:
        meta = ctx.get("metadata", {})
        key = (meta.get("source", ""), meta.get("page", 0), meta.get("chunk_index", 0))
        if key not in seen:
            seen.add(key)
            sources.append({
                "source": meta.get("source", ""),
                "page": meta.get("page", 1),
                "chunk_index": meta.get("chunk_index", 0),
            })

    # Hitung confidence sederhana: rata-rata score dari contexts yang digunakan
    avg_score = sum(ctx.get("score", 0.0) for ctx in contexts) / len(contexts) if contexts else 0.0
    confidence = round(avg_score, 4)

    # Simpan ke history jika conversation_id diberikan
    if body.conversation_id:
        conv = await session.get(Conversation, body.conversation_id)
        if conv:
            # Simpan pesan user
            user_msg = Message(
                conversation_id=body.conversation_id,
                role="user",
                content=body.question,
            )
            session.add(user_msg)

            # Simpan pesan assistant
            source_refs = [
                SourceReferenceSchema(
                    id=f"{s['source']}-{s['page']}-{s['chunk_index']}",
                    documentName=s["source"],
                    fileType=s["source"].split(".")[-1].lower(),
                    page=s["page"],
                    section=f"Chunk {s['chunk_index']}",
                    relevanceScore=confidence,
                    excerpt="",
                )
                for s in sources
            ]
            assistant_msg = Message(
                conversation_id=body.conversation_id,
                role="assistant",
                content=answer,
                sources_json=json.dumps([s.model_dump() for s in source_refs]) if source_refs else None,
            )
            session.add(assistant_msg)

            # Update metadata conversation
            conv.message_count += 2
            conv.updated_at = datetime.utcnow()
            if conv.title == "New Conversation":
                conv.title = body.question[:64]
            session.add(conv)
            await session.commit()

    return {
        "answer": answer,
        "sources": sources,
        "contexts_used": len(contexts),
        "confidence": confidence,
    }


@router.post("/upload")
async def upload_document(
    file: UploadFile = File(...),
    auto_ingest: bool = Query(default=False, description="Jika true, otomatis jalankan ingest setelah upload"),
):
    """
    Upload dokumen ke folder docs/.

    - Format yang didukung: .pdf, .txt, .md
    - File kosong akan ditolak
    - Jika nama file sudah ada, tambahkan timestamp agar tidak overwrite
    - Opsional: tambahkan ?auto_ingest=true untuk langsung ingest setelah upload

    Response:
        { "message": "...", "filename": "...", "path": "docs/..." }
    """
    # Step 1: Validasi ekstensi file
    _, ext = os.path.splitext(file.filename or "")
    ext = ext.lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"Format file '{ext}' tidak didukung. Format yang diizinkan: {', '.join(sorted(ALLOWED_EXTENSIONS))}",
        )

    # Step 2: Validasi file tidak kosong
    content = await file.read()
    if not content:
        raise HTTPException(status_code=400, detail="File tidak boleh kosong.")

    # Step 3: Tentukan nama file final — tambahkan timestamp jika nama sudah ada
    base_name = os.path.splitext(file.filename)[0]
    target_filename = file.filename
    target_path = os.path.join(DOCS_DIR, target_filename)

    if os.path.exists(target_path):
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        target_filename = f"{base_name}_{timestamp}{ext}"
        target_path = os.path.join(DOCS_DIR, target_filename)

    # Step 4: Pastikan folder docs/ ada, lalu simpan file
    os.makedirs(DOCS_DIR, exist_ok=True)
    with open(target_path, "wb") as f:
        f.write(content)

    # Step 5: Jika auto_ingest=true, jalankan ingest pipeline langsung
    ingest_result = None
    if auto_ingest:
        try:
            ingest_result = ingest_documents(DOCS_DIR)
        except Exception as e:
            # Upload sudah berhasil — jangan rollback karena ingest gagal
            # Kembalikan warning saja
            return {
                "message": "File uploaded successfully, tetapi ingest gagal.",
                "filename": target_filename,
                "path": f"docs/{target_filename}",
                "ingest_warning": str(e),
            }

    response = {
        "message": "File uploaded successfully",
        "filename": target_filename,
        "path": f"docs/{target_filename}",
    }

    if ingest_result:
        response["ingest"] = ingest_result

    return response


@router.get("/documents")
async def list_documents():
    """
    Listing semua nama file (source) yang chunk-nya sudah tersimpan di Qdrant.

    Response:
        { "sources": ["file1.pdf", "file2.txt"], "total": 2 }
    """
    try:
        sources = list_document_sources()
        return {"sources": sources, "total": len(sources)}
    except RuntimeError as e:
        raise HTTPException(status_code=503, detail=str(e))


@router.delete("/documents/{filename}")
async def delete_document(filename: str):
    """
    Hapus dokumen dari folder docs/ DAN semua chunk terkait dari Qdrant.

    Args:
        filename: Nama file yang ingin dihapus (contoh: "dokumen.pdf").

    Response sukses:
        { "message": "...", "filename": "...", "chunks_deleted": N, "file_deleted": true/false }

    Response jika tidak ditemukan:
        HTTP 404
    """
    # Validasi nama file — cegah path traversal attack
    if "/" in filename or "\\" in filename or ".." in filename:
        raise HTTPException(
            status_code=400,
            detail="Nama file tidak valid. Jangan gunakan karakter '/', '\\', atau '..'."
        )

    file_path = os.path.join(DOCS_DIR, filename)
    file_deleted = False
    chunks_deleted = 0

    # Hapus file fisik dari docs/ jika ada
    if os.path.exists(file_path):
        os.remove(file_path)
        file_deleted = True

    # Hapus chunks dari Qdrant
    try:
        chunks_deleted = delete_chunks_by_source(filename)
    except RuntimeError as e:
        raise HTTPException(status_code=503, detail=str(e))

    # Jika file tidak ada di disk DAN tidak ada chunk di Qdrant
    if not file_deleted and chunks_deleted == 0:
        raise HTTPException(
            status_code=404,
            detail=f"Dokumen '{filename}' tidak ditemukan di docs/ maupun di vector database."
        )

    return {
        "message": f"Dokumen '{filename}' berhasil dihapus.",
        "filename": filename,
        "chunks_deleted": chunks_deleted,
        "file_deleted": file_deleted,
    }
