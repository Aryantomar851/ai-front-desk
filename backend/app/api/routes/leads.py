from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from app.db.session import get_db
from app.api.deps import get_current_business
from app.models.all import Lead, Business
from app.schemas.all import LeadCreate, LeadResponse
from typing import List

router = APIRouter()

@router.get("", response_model=List[LeadResponse])
async def get_leads(
    current_business: Business = Depends(get_current_business),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(Lead).filter(Lead.business_id == current_business.id)
    )
    return result.scalars().all()

@router.post("", response_model=LeadResponse)
async def create_lead(
    item_in: LeadCreate,
    current_business: Business = Depends(get_current_business),
    db: AsyncSession = Depends(get_db)
):
    item = Lead(
        business_id=current_business.id,
        name=item_in.name,
        email=item_in.email,
        phone=item_in.phone
    )
    db.add(item)
    await db.commit()
    await db.refresh(item)
    return item

@router.delete("/{id}")
async def delete_lead(
    id: int,
    current_business: Business = Depends(get_current_business),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(Lead).filter(Lead.id == id, Lead.business_id == current_business.id)
    )
    item = result.scalars().first()
    if not item:
        raise HTTPException(status_code=404, detail="Lead not found")
        
    await db.delete(item)
    await db.commit()
    return {"success": True}
