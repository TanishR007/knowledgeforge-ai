def build_context(results: list[dict]) -> str:
    if not results:
        return ""
    
    context_parts = []

    for index, result in enumerate(results, start=1):
        context_parts.append(
            f"""
            [Source {index}]
            Document: {result["originalName"]}
            Chunk: {result["chunkIndex"]}
            Text: {result["text"]}
            """.strip()
        )
    
    return "\n\n".join(context_parts)