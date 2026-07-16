from typing import Optional
from pydantic import BaseModel, field_validator

class AskRequest(BaseModel):
    """Schema lama untuk /test-llm — dipertahankan agar tidak breaking change."""
    question: str

class AskRAGRequest(BaseModel):
    """Schema untuk endpoint /ask (RAG flow lengkap)."""
    question: str
    top_k: int = 5
    conversation_id: Optional[str] = None

    @field_validator("question")
    @classmethod
    def question_must_not_be_empty(cls, v: str) -> str:
        if not v or not v.strip():
            raise ValueError("Field 'question' tidak boleh kosong.")
        return v

    @field_validator("top_k")
    @classmethod
    def top_k_must_be_valid(cls, v: int) -> int:
        if v < 1 or v > 20:
            raise ValueError("Field 'top_k' harus antara 1 dan 20.")
        return v

class EmbeddingRequest(BaseModel):
    text: str

    @field_validator("text")
    @classmethod
    def text_must_not_be_empty(cls, v: str) -> str:
        if not v or not v.strip():
            raise ValueError("Field 'text' tidak boleh kosong.")
        return v

class RetrieveRequest(BaseModel):
    question: str
    top_k: int = 5

    @field_validator("question")
    @classmethod
    def question_must_not_be_empty(cls, v: str) -> str:
        if not v or not v.strip():
            raise ValueError("Field 'question' tidak boleh kosong.")
        return v

    @field_validator("top_k")
    @classmethod
    def top_k_must_be_valid(cls, v: int) -> int:
        if v < 1 or v > 20:
            raise ValueError("Field 'top_k' harus antara 1 dan 20.")
        return v
