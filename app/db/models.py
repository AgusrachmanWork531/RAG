import uuid
from datetime import datetime
from typing import Optional
from sqlmodel import Field, SQLModel


class Conversation(SQLModel, table=True):
    """Tabel: conversations — satu baris = satu percakapan."""
    __tablename__ = "conversations"

    id: str = Field(
        default_factory=lambda: str(uuid.uuid4()),
        primary_key=True,
    )
    title: str = Field(default="New Conversation")
    knowledge_base_id: str = Field(default="default")
    knowledge_base_name: str = Field(default="Local Documents")
    is_pinned: bool = Field(default=False)
    message_count: int = Field(default=0)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)


class Message(SQLModel, table=True):
    """Tabel: messages — satu baris = satu pesan dalam percakapan."""
    __tablename__ = "messages"

    id: str = Field(
        default_factory=lambda: str(uuid.uuid4()),
        primary_key=True,
    )
    conversation_id: str = Field(foreign_key="conversations.id", index=True)
    role: str  # Nilai harus "user" atau "assistant"
    content: str
    sources_json: Optional[str] = Field(default=None)
    # sources_json menyimpan list of SourceReference sebagai JSON string.
    # Format: '[{"id": "...", "documentName": "...", ...}]'
    created_at: datetime = Field(default_factory=datetime.utcnow)
