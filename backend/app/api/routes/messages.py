from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from app.db.session import get_db
from app.api.deps import get_current_business
from app.models.all import Message, KBItem, SenderType, Business
from app.schemas.all import MessageCreate, MessageResponse, AIReplyRequest, AIReplyResponse
from app.services.ai_service import AIService
from typing import List

router = APIRouter()

@router.get("", response_model=List[MessageResponse])
async def get_messages(
    current_business: Business = Depends(get_current_business),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(Message)
        .filter(Message.business_id == current_business.id)
        .order_by(Message.created_at.desc())
        .limit(50)
    )
    return result.scalars().all()

@router.post("/send", response_model=MessageResponse)
async def send_message(
    msg_in: MessageCreate,
    current_business: Business = Depends(get_current_business),
    db: AsyncSession = Depends(get_db)
):
    msg = Message(
        business_id=current_business.id,
        sender_type=msg_in.sender_type,
        content=msg_in.content
    )
    db.add(msg)
    await db.commit()
    await db.refresh(msg)
    return msg

@router.post("/ai-reply", response_model=AIReplyResponse)
async def ai_reply(
    req: AIReplyRequest,
    current_business: Business = Depends(get_current_business),
    db: AsyncSession = Depends(get_db)
):
    # Fetch Knowledge Base context
    kb_result = await db.execute(
        select(KBItem).filter(KBItem.business_id == current_business.id)
    )
    kb_items = kb_result.scalars().all()
    context = "\n".join([f"Q: {kb.question}\nA: {kb.answer}" for kb in kb_items])
    
    # Get AI Reply
    reply_text = await AIService.get_ai_reply(req.message, context)
    
    # Store bot reply
    bot_msg = Message(
        business_id=current_business.id,
        sender_type=SenderType.BOT,
        content=reply_text
    )
    db.add(bot_msg)
    await db.commit()
    
    return AIReplyResponse(reply=reply_text)
