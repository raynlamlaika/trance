from fastapi import FastAPI
import os

app = FastAPI(
    title="MicroLend Audit Service",
    version="1.0.0",
    description="Audit microservice for canonical event hashing and hash-chaining."
)

@app.get("/health", tags=["Health"])
def health_check():
    return {"status": "healthy", "service": "audit-svc"}
