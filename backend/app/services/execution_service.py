"""
backend/app/services/execution_service.py
Service for managing execution goals, human-in-the-loop approvals, and workflows.
"""
import logging
from datetime import datetime
from typing import Optional, List, Dict, Any
from bson import ObjectId

from fastapi import HTTPException
from backend.app.db.mongo import executions_collection, monitors_collection
from backend.app.models.schemas import ExecutionStatus

logger = logging.getLogger(__name__)

class ExecutionService:
    async def create_execution(self, monitor_id: str, goal_template: str) -> str:
        # Check monitor
        monitor = await monitors_collection().find_one({"_id": ObjectId(monitor_id)})
        if not monitor:
            raise HTTPException(status_code=404, detail="Monitor not found")
        
        # In a real app, here we would trigger the AG2 Researcher + Executor team
        # to generate the precise TinyFish steps. We simulate this for now:
        generated_instructions = f"Generated TinyFish instructions based on: {goal_template}"
        
        execution_doc = {
            "monitor_id": monitor_id,
            "goal_template": goal_template,
            "status": ExecutionStatus.PENDING_APPROVAL.value,
            "generated_instructions": generated_instructions,
            "tinyfish_session_id": None,
            "rejection_reason": None,
            "created_at": datetime.utcnow(),
            "resolved_at": None
        }
        res = await executions_collection().insert_one(execution_doc)
        return str(res.inserted_id)

    async def get_execution(self, execution_id: str) -> Optional[Dict[str, Any]]:
        doc = await executions_collection().find_one({"_id": ObjectId(execution_id)})
        if doc:
            doc["id"] = str(doc.pop("_id"))
        return doc
        
    async def list_executions(self, monitor_id: Optional[str] = None, skip: int = 0, limit: int = 20) -> tuple[int, List[Dict[str, Any]]]:
        query = {}
        if monitor_id:
            query["monitor_id"] = monitor_id
        
        cursor = executions_collection().find(query).sort("created_at", -1).skip(skip).limit(limit)
        docs = []
        async for c in cursor:
            c["id"] = str(c.pop("_id"))
            docs.append(c)
        total = await executions_collection().count_documents(query)
        return total, docs

    async def approve_execution(self, execution_id: str) -> Dict[str, Any]:
        """Approves the execution and starts the Temporal workflow."""
        doc = await executions_collection().find_one_and_update(
            {"_id": ObjectId(execution_id), "status": ExecutionStatus.PENDING_APPROVAL.value},
            {"$set": {
                "status": ExecutionStatus.APPROVED.value,
                "resolved_at": datetime.utcnow()
            }},
            return_document=True
        )
        if not doc:
            raise HTTPException(status_code=400, detail="Execution not found or not in pending state")
            
        doc["id"] = str(doc.pop("_id"))
        
        # Trigger Temporal ExecutionWorkflow
        try:
            from temporalio.client import Client
            client = await Client.connect("localhost:7233")
            await client.start_workflow(
                "ExecutionWorkflow",
                doc["id"],
                id=f"execution-workflow-{doc['id']}",
                task_queue="supplyintel-tasks",
            )
            logger.info(f"Started Temporal workflow for execution {doc['id']}")
        except Exception as e:
            logger.error(f"Failed to start Temporal execution workflow: {e}")
        
        return doc

    async def reject_execution(self, execution_id: str, reason: str) -> Dict[str, Any]:
        doc = await executions_collection().find_one_and_update(
            {"_id": ObjectId(execution_id), "status": ExecutionStatus.PENDING_APPROVAL.value},
            {"$set": {
                "status": ExecutionStatus.REJECTED.value,
                "rejection_reason": reason,
                "resolved_at": datetime.utcnow()
            }},
            return_document=True
        )
        if not doc:
            raise HTTPException(status_code=400, detail="Execution not found or not in pending state")
            
        doc["id"] = str(doc.pop("_id"))
        return doc

_exec_service = ExecutionService()

def get_execution_service() -> ExecutionService:
    return _exec_service
