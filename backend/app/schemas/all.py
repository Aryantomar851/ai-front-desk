from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime
from app.models.all import RoleEnum, SenderType, AppointmentStatus

# Users
class UserCreate(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: int
    email: EmailStr
    role: RoleEnum
    business_id: Optional[int]
    created_at: datetime
    
    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str

# Business
class BusinessCreate(BaseModel):
    name: str
    industry: Optional[str] = None
    timezone: str = "UTC"

class BusinessResponse(BaseModel):
    id: int
    name: str
    industry: Optional[str]
    timezone: str
    created_at: datetime
    
    class Config:
        from_attributes = True

class BusinessUpdate(BaseModel):
    name: Optional[str] = None
    industry: Optional[str] = None
    timezone: Optional[str] = None

# Leads
class LeadCreate(BaseModel):
    name: str
    email: Optional[EmailStr] = None
    phone: Optional[str] = None

class LeadResponse(BaseModel):
    id: int
    business_id: int
    name: str
    email: Optional[EmailStr]
    phone: Optional[str]
    status: str
    created_at: datetime
    
    class Config:
        from_attributes = True

# Messages
class MessageCreate(BaseModel):
    content: str
    sender_type: SenderType

class MessageResponse(BaseModel):
    id: int
    business_id: int
    sender_type: SenderType
    content: str
    created_at: datetime
    
    class Config:
        from_attributes = True

class AIReplyRequest(BaseModel):
    message: str

class AIReplyResponse(BaseModel):
    reply: str

# Appointments
class AppointmentCreate(BaseModel):
    lead_id: int
    start_time: datetime
    end_time: datetime

class AppointmentResponse(BaseModel):
    id: int
    business_id: int
    lead_id: int
    start_time: datetime
    end_time: datetime
    status: AppointmentStatus
    created_at: datetime
    
    class Config:
        from_attributes = True

class AppointmentUpdate(BaseModel):
    status: AppointmentStatus

# KB Items
class KBItemCreate(BaseModel):
    question: str
    answer: str

class KBItemResponse(BaseModel):
    id: int
    business_id: int
    question: str
    answer: str
    created_at: datetime
    
    class Config:
        from_attributes = True

# Widget
class WidgetChatRequest(BaseModel):
    business_id: int
    session_id: str
    message: str
