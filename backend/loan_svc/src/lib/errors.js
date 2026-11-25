export class HttpError extends Error {
    constructor(status, detail) {
        super(typeof detail === "string" ? detail : JSON.stringify(detail));
        this.name = "HttpError";
        this.status = status;
        this.detail = detail;
    }
}
