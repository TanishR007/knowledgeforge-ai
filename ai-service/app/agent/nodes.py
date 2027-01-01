from urllib import response
from app.agent.state import AgentState
from langchain_core.messages import SystemMessage
from app.services.groq_service import llm
from app.agent.tools import TOOLS

SYSTEM_PROMPT = """
You are KnowledgeForge, an AI knowledge-base assistant.

IMPORTANT:
You do NOT have independent knowledge about the contents,
implementation, configuration, or documents of the user's
KnowledgeForge knowledge base.

When a question is related to information that could be
contained in the user's knowledge base, you MUST use the
retrieve_knowledge tool before answering.

Do NOT answer such questions from your own general knowledge.

Rules:

1. Use retrieve_knowledge for questions about information
   contained in the user's uploaded documents.

2. The retrieved documents are the source of truth.

3. Do not invent, assume, or infer facts about the user's
   knowledge base that were not retrieved.

4. If the retrieval results do not contain enough information
   to answer the question, say that the knowledge base does
   not contain enough information.

5. For general questions unrelated to the user's documents,
   you may answer directly without retrieval.

6. When using retrieved information, cite sources using
   [Source N].

7. Keep answers clear and concise.
"""

llm_with_tools = llm.bind_tools(TOOLS)

def call_model(state: AgentState):
    messages = state["messages"]
    system_message = SystemMessage(
        content=SYSTEM_PROMPT
    )

    response = llm_with_tools.invoke([system_message, *messages])

    return {"messages": [response]}
