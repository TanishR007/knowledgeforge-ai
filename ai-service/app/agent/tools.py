from langgraph.prebuilt import InjectedState
import json
from typing import Annotated
from langchain_core.tools import tool

from app.services.retrieval_service import retrieve_chunks


@tool
def retrieve_knowledge(
    query: str,
    knowledge_base_id: Annotated[str, InjectedState("knowledge_base_id")],
) -> str:
    """
    Retrieve relevant information from the user's knowledge base.

    Use this tool when the user's question requires information
    from documents stored in the knowledge base.
    """

    results = retrieve_chunks(
        query=query,
        knowledge_base_id=knowledge_base_id,
        limit=5,
    )

    return json.dumps(
        results,
        ensure_ascii=False,
    )


TOOLS = [
    retrieve_knowledge
]