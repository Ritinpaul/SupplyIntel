"""
backend/app/agents/analyst_agent.py
AG2 (AutoGen) Analyst Agent.
"""
import os
from autogen import ConversableAgent

def get_analyst_agent() -> ConversableAgent:
    config_list = [{"model": "gemini-2.5-flash", "api_key": os.environ.get("GEMINI_API_KEY", "")}]
    
    return ConversableAgent(
        name="Analyst",
        system_message="You are an expert procurement analyst. Review raw extracted supply chain intelligence and generate risk assessments and actionable steps.",
        llm_config={"config_list": config_list}
    )
