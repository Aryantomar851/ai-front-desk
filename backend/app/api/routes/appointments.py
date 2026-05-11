from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from app.db.session import get_db
from app.api.deps import get_current_business
from app.models.all import Appointment, Business, Lead
from app.schemas.all import AppointmentCreate, AppointmentResponse, AppointmentUpdate
from typing import List

router = APIRouter()

@router.get("", response_model=List[AppointmentResponse])
async def get_appointments(
    current_business: Business = Depends(get_current_business),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(Appointment).filter(Appointment.business_id == current_business.id)
    )
    return result.scalars().all()

@router.post("", response_model=AppointmentResponse)
async def create_appointment(
    item_in: AppointmentCreate,
    current_business: Business = Depends(get_current_business),
    db: AsyncSession = Depends(get_db)
):
    # Verify lead exists for this business
    lead_result = await db.execute(
        select(Lead).filter(Lead.id == item_in.lead_id, Lead.business_id == current_business.id)
    )
    if not lead_result.scalars().first():
        raise HTTPException(status_code=404, detail="Lead not found")

    item = Appointment(
        business_id=current_business.id,
        lead_id=item_in.lead_id,
        start_time=item_in.start_time,
        end_time=item_in.end_time
    )
    db.add(item)
    await db.commit()
    await db.refresh(item)
    return item

@router.put("/{id}", response_model=AppointmentResponse)
async def update_appointment(
    id: int,
    item_in: AppointmentUpdate,
    current_business: Business = Depends(get_current_business),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(Appointment).filter(Appointment.id == id, Appointment.business_id == current_business.id)
    )
    item = result.scalars().first()
    if not item:
        raise HTTPException(status_code=404, detail="Appointment not found")
        
    item.status = item_in.status
    await db.commit()
    await db.refresh(item)
    return item
