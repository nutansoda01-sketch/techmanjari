from typing import Literal
from pydantic import BaseModel, ConfigDict, Field


class ManualEvent(BaseModel):
    model_config = ConfigDict(extra="forbid")
    type: Literal["pothole", "speed breaker", "road clear"]


class Settings(BaseModel):
    model_config = ConfigDict(extra="forbid")
    rate: float = Field(default=1, ge=0.5, le=8)
    warning_distance: float = Field(default=180, ge=30, le=400)
    warning_seconds: float = Field(default=18, ge=3, le=60)
    confirmations: int = Field(default=3, ge=2, le=12)
    absence: float = Field(default=2, ge=0.25, le=15)
    cooldown: float = Field(default=4, ge=0, le=60)
