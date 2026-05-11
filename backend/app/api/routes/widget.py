from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from app.db.session import get_db
from app.models.all import Business, KBItem, Message, SenderType, Lead
from app.schemas.all import WidgetChatRequest, AIReplyResponse
from app.services.ai_service import AIService
import re

router = APIRouter()

@router.post("/chat", response_model=AIReplyResponse)
async def widget_chat(
    req: WidgetChatRequest,
    db: AsyncSession = Depends(get_db)
):
    # 1. Verify business exists
    biz_result = await db.execute(select(Business).filter(Business.id == req.business_id))
    business = biz_result.scalars().first()
    if not business:
        raise HTTPException(status_code=404, detail="Business not found")

    # 2. Store user message (using session_id to identify lead or anonymous user)
    user_msg = Message(
        business_id=business.id,
        sender_type=SenderType.USER,
        content=req.message
    )
    db.add(user_msg)
    
    # 3. Simple Lead Capture Logic
    # If the user provides an email or phone, we can capture it.
    email_match = re.search(r'[\w\.-]+@[\w\.-]+\.\w+', req.message)
    if email_match:
        # Create lead if not exists
        lead_email = email_match.group(0)
        existing_lead = await db.execute(select(Lead).filter(Lead.business_id == business.id, Lead.email == lead_email))
        if not existing_lead.scalars().first():
            new_lead = Lead(business_id=business.id, name="Website Visitor", email=lead_email)
            db.add(new_lead)

    # 4. Fetch KB context
    kb_result = await db.execute(select(KBItem).filter(KBItem.business_id == business.id))
    kb_items = kb_result.scalars().all()
    context = "\n".join([f"Q: {kb.question}\nA: {kb.answer}" for kb in kb_items])
    
    # Optional: We could also pass previous messages from this session_id to the AI for memory.
    
    # 5. Get AI Reply
    reply_text = await AIService.get_ai_reply(req.message, context)
    
    # 6. Store bot reply
    bot_msg = Message(
        business_id=business.id,
        sender_type=SenderType.BOT,
        content=reply_text
    )
    db.add(bot_msg)
    await db.commit()
    
    return AIReplyResponse(reply=reply_text)
