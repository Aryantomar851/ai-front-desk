from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from app.db.session import get_db
from app.api.deps import get_current_user, get_current_business
from app.models.all import User, Business
from app.schemas.all import BusinessCreate, BusinessResponse, BusinessUpdate

router = APIRouter()

@router.post("/create", response_model=BusinessResponse)
async def create_business(
    business_in: BusinessCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    if current_user.business_id:
        raise HTTPException(status_code=400, detail="User already has a business")
        
    business = Business(
        name=business_in.name,
        industry=business_in.industry,
        timezone=business_in.timezone
    )
    db.add(business)
    await db.flush()  # To get the business ID
    
    current_user.business_id = business.id
    db.add(current_user)
    
    await db.commit()
    await db.refresh(business)
    return business

@router.get("/me", response_model=BusinessResponse)
async def get_my_business(
    current_business: Business = Depends(get_current_business)
):
    return current_business

@router.put("/update", response_model=BusinessResponse)
async def update_business(
    business_in: BusinessUpdate,
    current_business: Business = Depends(get_current_business),
    db: AsyncSession = Depends(get_db)
):
    update_data = business_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(current_business, field, value)
        
    db.add(current_business)
    await db.commit()
    await db.refresh(current_business)
    return current_business
