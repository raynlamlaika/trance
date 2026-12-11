FROM ghcr.io/astral-sh/uv:python3.11-alpine

ENV TZ=Africa/Casablanca \
    PYTHONUNBUFFERED=1 \
    UV_COMPILE_BYTECODE=1 \
    UV_LINK_MODE=copy

WORKDIR /srv/trust_circle_svc

RUN apk add --no-cache libpq tzdata && \
    cp /usr/share/zoneinfo/${TZ} /etc/localtime && \
    echo ${TZ} > /etc/timezone

COPY pyproject.toml uv.lock .python-version README.md ./
RUN uv sync --frozen --no-install-project --no-dev


COPY app ./app

WORKDIR /trust_circle_svc

ENV PATH="/srv/trust_circle_svc/.venv/bin:$PATH"

EXPOSE 8001

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8001"]