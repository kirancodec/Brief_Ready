from typing import Literal

from pydantic import BaseModel, Field


class AnalyzeRequest(BaseModel):
    document_text: str = Field(
        ...,
        min_length=1,
        max_length=10000,
        description="The original project request",
    )
    focus: Literal["general", "risks", "metrics"] = "general"


class EvidenceItem(BaseModel):
    text: str
    quote: str


class UnclearItem(EvidenceItem):
    reason: str


class AnalyzeResponse(BaseModel):
    summary: str
    confirmed: list[EvidenceItem] = Field(default_factory=list)
    unclear: list[UnclearItem] = Field(default_factory=list)
    missing: list[str] = Field(default_factory=list)
    deliverables: list[EvidenceItem] = Field(default_factory=list)
    questions: list[str] = Field(default_factory=list)
