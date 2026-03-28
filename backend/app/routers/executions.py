"""
backend/app/routers/executions.py
Router endpoints for Execution Layer.
"""
from typing import List, Optional
from fastapi import APIRouter, Depends, Query, HTTPException

from backend.app.models.schemas import ExecutionCreate, ExecutionReject, ExecutionResponse, PaginatedResponse
from backend.app.services.execution_service import ExecutionService, get_execution_service

router = APIRouter(tags=["Executions"])

@router.post("/executions", response_model=dict)
async def create_execution(
    monitor_id: str = Query(..., description="Target monitor ID"),
    payload: ExecutionCreate = None,
    service: ExecutionService = Depends(get_execution_service)
):
    """Create a new execution task. Triggers agent pipeline."""
    exec_id = await service.create_execution(monitor_id, payload.goal_template)
    return {"id": exec_id, "status": "pending_approval"}


@router.get("/executions", response_model=PaginatedResponse)
async def list_executions(
    monitor_id: Optional[str] = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    service: ExecutionService = Depends(get_execution_service)
):
    skip = (page - 1) * page_size
    total, items = await service.list_executions(monitor_id, skip, page_size)
    return PaginatedResponse(
        items=items,
        total=total,
        page=page,
        page_size=page_size,
        has_next=(skip + len(items)) < total
    )


@router.get("/executions/{execution_id}", response_model=ExecutionResponse)
async def get_execution(
    execution_id: str,
    service: ExecutionService = Depends(get_execution_service)
):
    doc = await service.get_execution(execution_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Execution not found")
    return doc


@router.post("/executions/{execution_id}/approve", response_model=ExecutionResponse)
async def approve_execution(
    execution_id: str,
    service: ExecutionService = Depends(get_execution_service)
):
    return await service.approve_execution(execution_id)


@router.post("/executions/{execution_id}/reject", response_model=ExecutionResponse)
async def reject_execution(
    execution_id: str,
    payload: ExecutionReject,
    service: ExecutionService = Depends(get_execution_service)
):
    return await service.reject_execution(execution_id, payload.reason)
