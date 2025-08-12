### Quickstart

Install dependencies:

```
poetry install
```

Set `OPENAI_API_KEY` in .env

To use the python sandbox:
set `E2B_API_KEY` in .env (https://e2b.dev/)

To use the Open Weather API:
set `WEATHER_API_KEY` in .env (https://openweathermap.org/api)

Launch server:

```bash
uvicorn main:app --reload
```

See OpenAPI documentation at http://127.0.0.1:8000/docs.

# Build the semantic index

Run:

```
python -m vectorstore.build_index
```

# Build the analytics database

```
python -m analytics.build_db
```

# Tests

Run:

```
pytest
```

# Docker

The backend is Dockerized, you can run container with the following command:

```shell
docker build -t myfastapiapp .
docker run -p 80:80 myfastapiapp
```

# Deploy on fly.

See https://fly.io/docs/languages-and-frameworks/dockerfile/

```shell
fly deploy
```

On first launch:

```shell
fly launch
```
