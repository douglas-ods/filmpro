import os
import sys

from agno.agent import Agent
from agno.models.openai import OpenAIChat
from agno.tools.tavily import TavilyTools
from dotenv import load_dotenv

# Allow importing sibling packages when this module is loaded from api/
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

load_dotenv()

from models.models import MovieRecommendation
from prompts import description, instructions
from tools.omdb import search_movie


def _build_agent() -> Agent:
    return Agent(
        name="FilmPro",
        description=description,
        instructions=instructions,
        model=OpenAIChat(id="gpt-4o-mini", api_key=os.getenv("OPENAI_API_KEY")),
        tools=[TavilyTools(), search_movie],
        add_datetime_to_context=True,
        output_schema=MovieRecommendation,
        debug_mode=False,
    )


async def get_recommendations(query: str) -> MovieRecommendation:
    agent = _build_agent()
    result = await agent.arun(query, stream=False)
    if result and result.content:
        return result.content
    raise RuntimeError("O agente não retornou recomendações.")
