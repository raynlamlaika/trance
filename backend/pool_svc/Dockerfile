# FROM ghcr.io/astral-sh/uv:python3.11-alpine

# WORKDIR /srv/pool_svc

# RUN apk add --no-cache libpq

# COPY pyproject.toml uv.lock .python-version README.md ./
# RUN uv sync --frozen --no-install-project --no-dev

# COPY app ./app

# ENV PATH="/srv/pool_svc/.venv/bin:$PATH" \
#     PYTHONUNBUFFERED=1


# EXPOSE 8000

# CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]


FROM ghcr.io/astral-sh/uv:python3.11-alpine

WORKDIR /srv/pool_svc

RUN apk add --no-cache libpq

COPY pyproject.toml uv.lock .python-version README.md ./
RUN uv sync --frozen --no-install-project --no-dev

# COPY app ./app

ENV PATH="/srv/pool_svc/.venv/bin:$PATH" \
    PYTHONUNBUFFERED=1

WORKDIR /pool_svc

EXPOSE 8000

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]