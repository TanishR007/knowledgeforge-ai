from langchain_core.messages import AIMessage, HumanMessage

def covert_message(messages):
    converted = []

    for message in messages:
        if message.role == "USER":
            converted.append(
                HumanMessage(content=message.content)
            )

        elif message.role == "ASSISTANT":
            converted.append(
                AIMessage(content=message.content)
            )

    return converted