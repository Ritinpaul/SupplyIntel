"""
backend/app/agents/researcher_agent.py
AG2 (AutoGen) Researcher Agent.
"""
import os
from autogen import ConversableAgent

def get_researcher_agent() -> ConversableAgent:
    config_list = [{"model": "gemini-2.5-flash", "api_key": os.environ.get("GEMINI_API_KEY", "")}]
    
    return ConversableAgent(
        name="Researcher",
        system_message="You are an expert supply chain researcher. You locate target portals and formulate context for extraction tasks.",
        llm_config={"config_list": config_list}
    )
