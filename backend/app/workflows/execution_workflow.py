"""
backend/app/workflows/execution_workflow.py
Temporal.io workflow for running the TinyFish agent execution.
"""
import logging
from datetime import timedelta
from temporalio import workflow

with workflow.unsafe.imports_passed_through():
    from temporalio import activity

logger = logging.getLogger(__name__)

@activity.defn
async def run_tinyfish_execution(execution_id: str) -> dict:
    # Here we would use get_tinyfish_client() and execute the goal_string.
    # We simulate success for the MVP logic.
    logger.info(f"Running TinyFish Execution {execution_id}")
    import asyncio
    await asyncio.sleep(2)  # Simulate API call
    return {"status": "success", "execution_id": execution_id, "agentops_session": "session_12345"}

@activity.defn
async def update_execution_status(payload: dict) -> None:
    from backend.app.db.mongo import executions_collection
    from backend.app.models.schemas import ExecutionStatus
    from bson import ObjectId
    
    execution_id = payload["execution_id"]
    status_str = ExecutionStatus.COMPLETED.value if payload["status"] == "success" else ExecutionStatus.FAILED.value
    
    await executions_collection().update_one(
        {"_id": ObjectId(execution_id)},
        {"$set": {"status": status_str, "tinyfish_session_id": payload.get("agentops_session")}}
    )

@workflow.defn
class ExecutionWorkflow:
    @workflow.run
    async def run(self, execution_id: str) -> dict:
        result = await workflow.execute_activity(
            run_tinyfish_execution,
            execution_id,
            start_to_close_timeout=timedelta(minutes=5),
        )
        await workflow.execute_activity(
            update_execution_status,
            result,
            start_to_close_timeout=timedelta(seconds=10),
        )
        return result
