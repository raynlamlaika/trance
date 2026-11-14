FROM ghcr.io/astral-sh/uv:python3.11-alpine

# --- 1. Environment configuration (set early so every later layer benefits) ---
ENV TZ=Africa/Casablanca \
    PYTHONUNBUFFERED=1 \
    UV_COMPILE_BYTECODE=1 \
    UV_LINK_MODE=copy

WORKDIR /srv/trust_circle_svc

# --- 2. Runtime deps + timezone in a single layer -------------------------
# - `libpq` is kept for psycopg
# - `tzdata` is installed only temporarily to copy the zone file, then removed, # && apk del tzdata  --# remove the ~2-3 MB package
RUN apk add --no-cache libpq tzdata && \
    cp /usr/share/zoneinfo/${TZ} /etc/localtime && \
    echo ${TZ} > /etc/timezone

# --- 3. Dependencies (cached layer) ---------------------------------------
# Copies only manifest files, so this layer is invalidated only when deps change
COPY pyproject.toml uv.lock .python-version README.md ./
RUN uv sync --frozen --no-install-project --no-dev

# --- 4. Application code --------------------------------------------------
# COPY app ./app

WORKDIR /trust_circle_svc

# --- 5. Runtime configuration ---------------------------------------------
ENV PATH="/srv/trust_circle_svc/.venv/bin:$PATH"

EXPOSE 8001

CMD ["uvicorn", "app.main:app", "--reload", "--host", "0.0.0.0", "--port", "8001"]