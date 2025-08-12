import aioduckdb


async def query_titanic(query: str) -> str:
    """Execute an SQL query on a duck db database asynchronously.

    The schema is:

    CREATE TABLE titanic (
        PassengerId INT,
        Survived INT,
        Pclass INT,
        Name VARCHAR,
        Sex VARCHAR,
        Age FLOAT,
        SibSp INT,
        Parch INT,
        Ticket VARCHAR,
        Fare FLOAT,
        Cabin VARCHAR,
        Embarked VARCHAR
    )

    Args:
        query: An SQL query string
    """
    async with aioduckdb.connect(
        database=".duck_db/titanic.db", read_only=False
    ) as con:
        result = await con.execute(query)
        return await result.fetchall()
