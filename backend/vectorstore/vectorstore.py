from langchain_community.vectorstores import Chroma

PERSIST_DIRECTORY = "./chroma_db"

try:
    from dotenv import load_dotenv

    load_dotenv()
except:
    pass


def get_vectorstore(embedding_function):
    return Chroma(
        persist_directory=PERSIST_DIRECTORY, embedding_function=embedding_function
    )
