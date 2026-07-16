import json
from datetime import datetime
from typing import Optional
from pydantic import BaseModel


class SourceReferenceSchema(BaseModel):
    id: str
    documentName: str
    fileType: str
    page: Optional[int] = None
    section: Optional[str] = None
    relevanceScore: float
    excerpt: str


class MessageSchema(BaseModel):
    id: str
    role: str
    content: str
    sources: list[SourceReferenceSchema] = []
    timestamp: datetime

    @classmethod
    def from_db_message(cls, msg) -> "MessageSchema":
        """Konversi dari ORM Message ke MessageSchema."""
        sources = []
        if msg.sources_json:
            raw = json.loads(msg.sources_json)
            sources = [SourceReferenceSchema(**s) for s in raw]
        return cls(
            id=msg.id,
            role=msg.role,
            content=msg.content,
            sources=sources,
            timestamp=msg.created_at,
        )


class ConversationSummarySchema(BaseModel):
    """Response untuk list conversations (tanpa messages)."""
    id: str
    title: str
    knowledgeBaseId: str
    knowledgeBaseName: str
    isPinned: bool
    messageCount: int
    createdAt: datetime
    updatedAt: datetime


class ConversationDetailSchema(ConversationSummarySchema):
    """Response untuk single conversation (dengan messages)."""
    messages: list[MessageSchema]


class CreateConversationRequest(BaseModel):
    knowledgeBaseId: str = "default"
    knowledgeBaseName: str = "Local Documents"


class AddMessageRequest(BaseModel):
    role: str  # "user" atau "assistant"
    content: str
    sources: list[SourceReferenceSchema] = []


class UpdateConversationRequest(BaseModel):
    title: Optional[str] = None
    isPinned: Optional[bool] = None
