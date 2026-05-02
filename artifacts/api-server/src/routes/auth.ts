import { Router } from "express";
import { authMiddleware, type AuthRequest } from "../middlewares/auth";
import {
  getCurrentUser,
  listUsers,
  loginUser,
  registerUser,
} from "../services/auth.service";

const router = Router();

router.post("/register", async (req, res) => {
  const result = await registerUser(req.body);
  if (!result.ok) {
    res
      .status(result.status)
      .json({ error: result.error, details: result.details });
    return;
  }

  res.status(201).json({ user: result.user, token: result.token });
});

router.post("/login", async (req, res) => {
  const result = await loginUser(req.body);
  if (!result.ok) {
    res.status(result.status).json({ error: result.error });
    return;
  }

  res.json({ user: result.user, token: result.token });
});

router.get("/me", authMiddleware, async (req: AuthRequest, res) => {
  const user = await getCurrentUser(req.userId!);
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }
  res.json(user);
});

router.get("/users", authMiddleware, async (_req, res) => {
  res.json(await listUsers());
});

export default router;
