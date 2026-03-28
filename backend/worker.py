"""
backend/worker.py
Temporal Worker script. 
Run standalone: python -m backend.worker
"""
import asyncio
import logging
from temporalio.client import Client
from temporalio.worker import Worker

from backend.app.workflows.execution_workflow import ExecutionWorkflow, run_tinyfish_execution, update_execution_status
from backend.app.workflows.monitor_workflow import MonitorWorkflow, trigger_monitor_crawl
from backend.app.db.mongo import init_mongo, close_mongo

async def main():
    logging.basicConfig(level=logging.INFO)
    
    # Init Mongo since Activities will use it
    await init_mongo()
    
    client = await Client.connect("localhost:7233")
    worker = Worker(
        client,
        task_queue="supplyintel-tasks",
        workflows=[ExecutionWorkflow, MonitorWorkflow],
        activities=[run_tinyfish_execution, update_execution_status, trigger_monitor_crawl],
    )
    logging.info("Starting Temporal worker...")
    try:
        await worker.run()
    finally:
        await close_mongo()

if __name__ == "__main__":
    asyncio.run(main())
