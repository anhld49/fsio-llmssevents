import duckdb

con = duckdb.connect(database=".duck_db/titanic.db", read_only=False)


def init_db():
    con.execute(
        """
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
    """
    )

    csv_file_path = "data/titanic/titanic.csv"
    con.execute(f"COPY titanic FROM '{csv_file_path}' (HEADER)")

    query_result = con.execute(
        "SELECT * FROM titanic WHERE Age > 50 LIMIT 5"
    ).fetchall()

    for row in query_result:
        print(row)

    con.close()


if __name__ == "__main__":
    init_db()
