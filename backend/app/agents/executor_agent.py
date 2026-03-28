"""
backend/app/agents/executor_agent.py
AG2 (AutoGen) Executor Agent.
"""
import os
from autogen import ConversableAgent

def get_executor_agent() -> ConversableAgent:
    config_list = [{"model": "gemini-2.5-flash", "api_key": os.environ.get("GEMINI_API_KEY", "")}]
    
    return ConversableAgent(
        name="Executor",
        system_message="You translate strategic procurement goals into precise JSON configurations and DSL execution strings for the TinyFish Web Agent API. Do not write Python code, only JSON TinyFish goals.",
        llm_config={"config_list": config_list}
    )
