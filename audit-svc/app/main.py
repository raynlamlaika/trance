from fastapi import FastAPI
from app.database import engine, Base
from models.audit import AuditEventModel, AnchorBatchModel, ProofModel

app = FastAPI(
    title="MicroLend Audit Service",
    version="1.0.0",
    description="Audit microservice for canonical event hashing and hash-chaining."
)

@app.on_event("startup")
def startup_event():
    # Automatically create database tables on application start for testing/dev
    Base.metadata.create_all(bind=engine)

@app.get("/health", tags=["Health"])
def health_check():
    return {"status": "healthy", "service": "audit-svc", "database": "connected"}
