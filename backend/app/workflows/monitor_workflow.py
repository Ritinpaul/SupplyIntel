"""
backend/app/workflows/monitor_workflow.py
Durable crawl loop for monitors.
"""
from datetime import timedelta
from temporalio import workflow

with workflow.unsafe.imports_passed_through():
    from temporalio import activity

@activity.defn
async def trigger_monitor_crawl(monitor_id: str) -> str:
    # Trigger crawler_service.run_crawl
    return f"Crawled {monitor_id}"

@workflow.defn
class MonitorWorkflow:
    @workflow.run
    async def run(self, monitor_id: str, interval_minutes: int) -> None:
        # Simple robust infinite loop handling
        while True:
            await workflow.execute_activity(
                trigger_monitor_crawl, 
                monitor_id, 
                start_to_close_timeout=timedelta(minutes=5)
            )
            # Sleep until next crawl
            await workflow.sleep(timedelta(minutes=interval_minutes))
