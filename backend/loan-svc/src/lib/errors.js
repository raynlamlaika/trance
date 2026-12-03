export class HttpError extends Error {
    constructor(status, detail) {
        super(typeof detail === "string" ? detail : JSON.stringify(detail));
        this.name = "HttpError";
        this.status = status;
        this.detail = detail;
    }
}

export class PoolRefused extends HttpError {
    constructor(reason) {
        super(409, `pool_svc refused: ${reason}`);
        this.name = "PoolRefused";
        this.reason = reason;
    }
}

