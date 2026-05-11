from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from app.db.session import get_db
from app.api.deps import get_current_business
from app.models.all import KBItem, Business
from app.schemas.all import KBItemCreate, KBItemResponse
from typing import List

router = APIRouter()

@router.get("", response_model=List[KBItemResponse])
async def get_kb_items(
    current_business: Business = Depends(get_current_business),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(KBItem).filter(KBItem.business_id == current_business.id)
    )
    return result.scalars().all()

@router.post("", response_model=KBItemResponse)
async def create_kb_item(
    item_in: KBItemCreate,
    current_business: Business = Depends(get_current_business),
    db: AsyncSession = Depends(get_db)
):
    item = KBItem(
        business_id=current_business.id,
        question=item_in.question,
        answer=item_in.answer
    )
    db.add(item)
    await db.commit()
    await db.refresh(item)
    return item

@router.delete("/{id}")
async def delete_kb_item(
    id: int,
    current_business: Business = Depends(get_current_business),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(KBItem).filter(KBItem.id == id, KBItem.business_id == current_business.id)
    )
    item = result.scalars().first()
    if not item:
        raise HTTPException(status_code=404, detail="KB Item not found")
        
    await db.delete(item)
    await db.commit()
    return {"success": True}
