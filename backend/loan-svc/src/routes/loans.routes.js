import { Router } from "express";

import { currentUser, requireUser, requireAdmin } from "../middleware/auth.js";
import { parse } from "../middleware/validate.js";
import { applySchema, eligibilityOut, loanIdParams, loanOut, myLoansQuery, repaySchema } from "../schemas/loan.schemas.js";
import * as loans from "../services/loan.service.js";

export const loansRouter = Router();

loansRouter.use(requireUser);

loansRouter.get("/eligibility", async (req, res) => {
    const user = currentUser(req);
    const eligibility = await loans.evaluate(user.userId);
    res.json(eligibilityOut(eligibility));
});

loansRouter.post("/apply", async (req, res) => {
    const input = parse(applySchema, req.body, "body");
    const user = currentUser(req);
    const loan = await loans.apply(user.userId, user.username, input);
    res.status(201).json(loanOut(loan));
});

loansRouter.get("/", async (req, res) => {
    const query = parse(myLoansQuery, req.query, "query");
    const user = currentUser(req);
    const loanList = await loans.listLoans(user.userId, query);
    res.json(loanList.map(loanOut));
});

loansRouter.get("/:loanId", async (req, res) => {
    const { loanId } = parse(loanIdParams, req.params, "path");
    const user = currentUser(req);
    res.json(await loans.getLoanDetail(loanId, user.userId));
});

loansRouter.post("/:loanId/repay", async (req, res) => {
    const { loanId } = parse(loanIdParams, req.params, "path");
    const input = parse(repaySchema, req.body, "body");
    const user = currentUser(req);
    const loan = await loans.repay(
        loanId,
        user.userId,
        input.idempotency_key,
    );
    res.json(loanOut(loan));
});

loansRouter.get("/admin/users/:userId/open-loan", requireAdmin, async (req, res) => {
    const userId = Number(req.params.userId);

    if (!Number.isSafeInteger(userId) || userId <= 0) {
        return res.status(400).json({ error: "Invalid user id" });
    }

    res.json(await loans.getUserOpenLoan(userId));
});