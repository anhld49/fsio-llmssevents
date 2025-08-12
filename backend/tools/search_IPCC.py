from retriever.retriever import get_relevant_documents


async def search_IPCC(query: str):
    """Search for relevant documents in the IPCC domain.

    Args:
        query: A string representing the search query to find relevant documents in the IPCC (Intergovernmental Panel on Climate Change) domain.
    """
    results = await get_relevant_documents(query, filters=[{"domain": "IPCC"}])
    return results
