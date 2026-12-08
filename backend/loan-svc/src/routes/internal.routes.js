import { Router } from "express";
import { requireInternalToken } from "../middleware/internalAuth.js";
import { deleteUserData } from "../services/user-deletion.service.js";

export const internalRouter = Router();

internalRouter.post(
    "/users/:userId/delete",
    requireInternalToken,
    async (req, res, next) => {
        try {
            const userId = Number(req.params.userId);

            if (!Number.isSafeInteger(userId) || userId <= 0) {
                return res.status(400).json({ error: "Invalid user id" });
            }

            const result = await deleteUserData(userId);

            if (result.updated === 0) {
                return res.status(404).json({ error: "User not found" });
            }
            return res.status(200).json({ user_id: userId, ...result });
        } catch (error) {
            return next(error);
        }
    },
);