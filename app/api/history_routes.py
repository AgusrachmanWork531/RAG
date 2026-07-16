import json
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlmodel import select

from app.db.database import get_session
from app.db.models import Conversation, Message
from app.schemas.conversation import (
    AddMessageRequest,
    ConversationDetailSchema,
    ConversationSummarySchema,
    CreateConversationRequest,
    MessageSchema,
    UpdateConversationRequest,
)

history_router = APIRouter(prefix="/conversations", tags=["history"])


# ─── ENDPOINT 1: GET /conversations ──────────────────────────────────────────
@history_router.get("", response_model=list[ConversationSummarySchema])
async def list_conversations(session: AsyncSession = Depends(get_session)):
    """
    Kembalikan semua conversations, diurutkan updated_at DESC.
    Response adalah list ConversationSummarySchema (tanpa messages).
    """
    result = await session.execute(
        select(Conversation).order_by(Conversation.updated_at.desc())
    )
    rows = result.scalars().all()
    return [
        ConversationSummarySchema(
            id=row.id,
            title=row.title,
            knowledgeBaseId=row.knowledge_base_id,
            knowledgeBaseName=row.knowledge_base_name,
            isPinned=row.is_pinned,
            messageCount=row.message_count,
            createdAt=row.created_at,
            updatedAt=row.updated_at,
        )
        for row in rows
    ]


# ─── ENDPOINT 2: POST /conversations ─────────────────────────────────────────
@history_router.post("", response_model=ConversationSummarySchema, status_code=201)
async def create_conversation(
    body: CreateConversationRequest,
    session: AsyncSession = Depends(get_session),
):
    """
    Buat conversation baru. Kembalikan ConversationSummarySchema dari baris yang dibuat.
    """
    conv = Conversation(
        knowledge_base_id=body.knowledgeBaseId,
        knowledge_base_name=body.knowledgeBaseName,
    )
    session.add(conv)
    await session.commit()
    await session.refresh(conv)
    return ConversationSummarySchema(
        id=conv.id,
        title=conv.title,
        knowledgeBaseId=conv.knowledge_base_id,
        knowledgeBaseName=conv.knowledge_base_name,
        isPinned=conv.is_pinned,
        messageCount=conv.message_count,
        createdAt=conv.created_at,
        updatedAt=conv.updated_at,
    )


# ─── ENDPOINT 3: GET /conversations/{id} ─────────────────────────────────────
@history_router.get("/{conversation_id}", response_model=ConversationDetailSchema)
async def get_conversation(
    conversation_id: str,
    session: AsyncSession = Depends(get_session),
):
    """
    Kembalikan satu conversation dengan semua messages-nya, diurutkan created_at ASC.
    HTTP 404 jika conversation_id tidak ditemukan.
    """
    conv = await session.get(Conversation, conversation_id)
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation tidak ditemukan.")

    result = await session.execute(
        select(Message)
        .where(Message.conversation_id == conversation_id)
        .order_by(Message.created_at.asc())
    )
    messages = result.scalars().all()

    return ConversationDetailSchema(
        id=conv.id,
        title=conv.title,
        knowledgeBaseId=conv.knowledge_base_id,
        knowledgeBaseName=conv.knowledge_base_name,
        isPinned=conv.is_pinned,
        messageCount=conv.message_count,
        createdAt=conv.created_at,
        updatedAt=conv.updated_at,
        messages=[MessageSchema.from_db_message(m) for m in messages],
    )


# ─── ENDPOINT 4: PATCH /conversations/{id} ───────────────────────────────────
@history_router.patch("/{conversation_id}", response_model=ConversationSummarySchema)
async def update_conversation(
    conversation_id: str,
    body: UpdateConversationRequest,
    session: AsyncSession = Depends(get_session),
):
    """
    Update title dan/atau isPinned pada satu conversation.
    Field yang tidak disertakan dalam body tidak diubah (partial update).
    HTTP 404 jika conversation_id tidak ditemukan.
    """
    conv = await session.get(Conversation, conversation_id)
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation tidak ditemukan.")

    if body.title is not None:
        conv.title = body.title
    if body.isPinned is not None:
        conv.is_pinned = body.isPinned
    conv.updated_at = datetime.utcnow()

    session.add(conv)
    await session.commit()
    await session.refresh(conv)
    return ConversationSummarySchema(
        id=conv.id,
        title=conv.title,
        knowledgeBaseId=conv.knowledge_base_id,
        knowledgeBaseName=conv.knowledge_base_name,
        isPinned=conv.is_pinned,
        messageCount=conv.message_count,
        createdAt=conv.created_at,
        updatedAt=conv.updated_at,
    )


# ─── ENDPOINT 5: DELETE /conversations/{id} ──────────────────────────────────
@history_router.delete("/{conversation_id}", status_code=204)
async def delete_conversation(
    conversation_id: str,
    session: AsyncSession = Depends(get_session),
):
    """
    Hapus conversation DAN semua messages-nya.
    HTTP 404 jika conversation_id tidak ditemukan.
    HTTP 204 No Content jika berhasil.
    """
    conv = await session.get(Conversation, conversation_id)
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation tidak ditemukan.")

    # Hapus semua messages milik conversation ini terlebih dahulu
    result = await session.execute(
        select(Message).where(Message.conversation_id == conversation_id)
    )
    for msg in result.scalars().all():
        await session.delete(msg)

    await session.delete(conv)
    await session.commit()


# ─── ENDPOINT 6: POST /conversations/{id}/messages ───────────────────────────
@history_router.post(
    "/{conversation_id}/messages",
    response_model=MessageSchema,
    status_code=201,
)
async def add_message(
    conversation_id: str,
    body: AddMessageRequest,
    session: AsyncSession = Depends(get_session),
):
    """
    Tambahkan satu message ke conversation.
    Juga update: conversation.updated_at dan conversation.message_count += 1.
    Jika pesan pertama dari user, update conversation.title = 64 karakter pertama content.
    HTTP 404 jika conversation_id tidak ditemukan.
    HTTP 422 jika role bukan 'user' or 'assistant'.
    """
    if body.role not in ("user", "assistant"):
        raise HTTPException(status_code=422, detail="role harus 'user' atau 'assistant'.")

    conv = await session.get(Conversation, conversation_id)
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation tidak ditemukan.")

    # Serialisasi sources ke JSON string
    sources_json = None
    if body.sources:
        sources_json = json.dumps([s.model_dump() for s in body.sources])

    msg = Message(
        conversation_id=conversation_id,
        role=body.role,
        content=body.content,
        sources_json=sources_json,
    )
    session.add(msg)

    # Update metadata conversation
    conv.message_count += 1
    conv.updated_at = datetime.utcnow()

    # Update title hanya jika: ini pesan user pertama DAN title masih default
    if body.role == "user" and conv.title == "New Conversation":
        conv.title = body.content[:64]

    session.add(conv)
    await session.commit()
    await session.refresh(msg)

    return MessageSchema.from_db_message(msg)
