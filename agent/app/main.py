import asyncio
from datetime import datetime
from pathlib import Path

from dotenv import load_dotenv
load_dotenv(Path(__file__).resolve().parent.parent / ".env")

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
from app.browser import execute_plan
from app.planner import create_plan, AgentPlan

app = FastAPI(
    title="AgentOS AI Agent",
    description="AI planning and browser automation service",
    version="1.0.0"
)

# Keep references to background tasks so Python's garbage collector never cancels them
scheduled_tasks = set()


class TaskRequest(BaseModel):
    instruction: str = Field(min_length=3, max_length=2000)


async def run_scheduled_plan(plan: AgentPlan, delay_seconds: float):
    try:
        print(f"[AgentOS] Scheduled '{plan.task_summary}' in {delay_seconds:.1f}s (at {plan.scheduled_at})")
        await asyncio.sleep(delay_seconds)
        print(f"[AgentOS] Triggering scheduled task: {plan.task_summary}")
        await execute_plan(plan)
    except Exception as exc:
        print(f"[AgentOS] Scheduled task failed: {exc}")


@app.get("/")
def home():
    return {"message": "AgentOS AI Agent is running"}


@app.get("/health")
def health():
    return {"status": "healthy"}


@app.post("/plan", response_model=AgentPlan)
def generate_task_plan(request: TaskRequest):
    try:
        plan = create_plan(request.instruction)
        return plan
    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )


@app.post("/execute")
async def execute_task(request: TaskRequest):
    try:
        # Step 1: Ask Gemini to create a plan
        plan = create_plan(request.instruction)

        # Step 2: Check if this task is scheduled for the future
        if plan.scheduled_at:
            target_time = datetime.fromisoformat(plan.scheduled_at)
            if target_time.tzinfo is not None:
                target_time = target_time.astimezone().replace(tzinfo=None)

            delay_seconds = (target_time - datetime.now()).total_seconds()
            if delay_seconds > 0:
                task = asyncio.create_task(run_scheduled_plan(plan, delay_seconds))
                scheduled_tasks.add(task)
                task.add_done_callback(scheduled_tasks.discard)

                return {
                    "task": request.instruction,
                    "status": "SCHEDULED",
                    "scheduled_at": plan.scheduled_at,
                    "plan": plan.model_dump(),
                    "execution_results": [
                        {
                            "step_number": 0,
                            "action": "schedule",
                            "description": f"Scheduled to run at {plan.scheduled_at}",
                            "status": "scheduled",
                            "output": f"Queued to run at {plan.scheduled_at}"
                        }
                    ]
                }

        # Step 3: Execute immediately if no future time was requested
        results = await execute_plan(plan)

        return {
            "task": request.instruction,
            "plan": plan.model_dump(),
            "execution_results": results
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )