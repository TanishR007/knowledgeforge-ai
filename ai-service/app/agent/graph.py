from langgraph.graph import END, START, StateGraph
from langgraph.prebuilt import ToolNode
from app.agent.nodes import call_model
from app.agent.router import should_continue
from app.agent.state import AgentState
from app.agent.tools import TOOLS

builder = StateGraph(AgentState)

builder.add_node("agent", call_model)
builder.add_node("tools", ToolNode(TOOLS))
builder.add_edge(START, "agent")
builder.add_conditional_edges(
    "agent",
    should_continue,
    {
        "tools": "tools",
        "end": END
    }
)
builder.add_edge("tools", "agent")

graph = builder.compile()