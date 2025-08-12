import asyncio
from langchain_openai import OpenAIEmbeddings
from vectorstore.vectorstore import get_vectorstore

LIMIT = 5


async def get_relevant_documents(query: str, filters=[]):
    embedding_function = OpenAIEmbeddings()
    vectorstore = get_vectorstore(embedding_function)

    loop = asyncio.get_running_loop()
    # Use run_in_executor to run the synchronous similarity_search_with_score in a non-blocking way
    docs = await loop.run_in_executor(
        None,  # None uses the default executor (ThreadPoolExecutor)
        lambda: vectorstore.similarity_search_with_score(
            query=query,
            filter=format_filter(filters),
            k=LIMIT,
        ),
    )

    results = []
    for i, (doc, score) in enumerate(docs):
        doc.metadata["similarity_score"] = score
        doc.metadata["page"] = int(doc.metadata["page"])
        results.append({"content": doc.page_content, "metadata": doc.metadata})

    return results


def format_filter(filters):
    # https://docs.trychroma.com/usage-guide#using-logical-operators
    if len(filters) <= 1:
        return filters[0]
    and_filters = []
    for field, condition in filters.items():
        and_filters.append({field: condition})
    return {"$and": and_filters}
