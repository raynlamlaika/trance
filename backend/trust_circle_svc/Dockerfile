FROM ghcr.io/astral-sh/uv:python3.11-alpine

WORKDIR /srv/trust_circle_svc

RUN apk add --no-cache libpq

COPY pyproject.toml uv.lock .python-version README.md ./
RUN uv sync --frozen --no-install-project --no-dev

COPY app ./app

ENV PATH="/srv/trust_circle_svc/.venv/bin:$PATH" \
    PYTHONUNBUFFERED=1

EXPOSE 8001

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8001"]
