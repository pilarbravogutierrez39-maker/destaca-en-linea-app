# Shared Pydantic models
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional, Dict
from datetime import datetime, timezone
import uuid


# ============================================
# LEAD MODELS
# ============================================

class LeadFormInput(BaseModel):
    nombre: str
    telefono: str
    empresa: str
    email: str
    interes_principal: str
    presupuesto_mensual: str
    mensaje: str
    acepto_tratamiento: bool = True

class Lead(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    nombre: str
    telefono: str
    empresa: str
    email: str
    interes_principal: str
    presupuesto_mensual: str
    mensaje: str
    acepto_tratamiento: bool
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    status: str = "nuevo"


# ============================================
# CHAT MODELS
# ============================================

class ChatMessageInput(BaseModel):
    message: str
    session_id: str

class ChatMessageResponse(BaseModel):
    response: str
    session_id: str
    email_captured: Optional[str] = None

class ChatLead(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: str
    session_id: str
    source: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    status: str = "nuevo"


# ============================================
# SUCCESS CASES MODELS
# ============================================

class SuccessCaseInput(BaseModel):
    title: str
    category: str
    location: str
    url: str
    description: str
    results: List[str]
    image_url: Optional[str] = None
    # Multi-language support
    translations: Optional[Dict[str, Dict]] = None  # {"en": {"title": "...", "description": "..."}, ...}

class SuccessCase(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    category: str
    location: str
    url: str
    description: str
    results: List[str]
    image_url: Optional[str] = None
    translations: Optional[Dict[str, Dict]] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class SuccessCaseUpdate(BaseModel):
    title: Optional[str] = None
    category: Optional[str] = None
    location: Optional[str] = None
    url: Optional[str] = None
    description: Optional[str] = None
    results: Optional[List[str]] = None
    image_url: Optional[str] = None
    translations: Optional[Dict[str, Dict]] = None


# ============================================
# BLOG MODELS
# ============================================

class BlogInput(BaseModel):
    title: str
    slug: str
    excerpt: str
    content: str  # HTML content from rich editor
    cover_image: Optional[str] = None
    author: str = "Destaca en Línea"
    category: str = "Marketing Digital"
    tags: List[str] = []
    published: bool = True
    # Multi-language support
    translations: Optional[Dict[str, Dict]] = None  # {"en": {"title": "...", "content": "..."}, ...}

class Blog(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    slug: str
    excerpt: str
    content: str
    cover_image: Optional[str] = None
    author: str = "Destaca en Línea"
    category: str = "Marketing Digital"
    tags: List[str] = []
    published: bool = True
    translations: Optional[Dict[str, Dict]] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class BlogUpdate(BaseModel):
    title: Optional[str] = None
    slug: Optional[str] = None
    excerpt: Optional[str] = None
    content: Optional[str] = None
    cover_image: Optional[str] = None
    author: Optional[str] = None
    category: Optional[str] = None
    tags: Optional[List[str]] = None
    published: Optional[bool] = None
    translations: Optional[Dict[str, Dict]] = None


# ============================================
# ADMIN MODELS
# ============================================

class AdminLoginInput(BaseModel):
    email: str
    password: str

class AdminTokenResponse(BaseModel):
    success: bool
    token: str
    message: str


# ============================================
# STATUS CHECK MODELS
# ============================================

class StatusCheck(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class StatusCheckCreate(BaseModel):
    client_name: str
