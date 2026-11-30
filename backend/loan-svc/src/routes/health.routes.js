import { Router } from "express";
import { prisma } from "../lib/prisma.js";

export const healthRouter = Router();

healthRouter.get("/", (_req, res) => {
    res.json({ status: "ok", service: "loan-svc" });
});

healthRouter.get("/ready", async (_req, res) => {
    try {
        await prisma.$queryRaw`SELECT 1`;
        res.json({ status: "ok", service: "loan-svc", database: "ok" });
    } catch {
        res.status(503).json({ status: "unavailable", service: "loan-svc", database: "unreachable" });
    }
});