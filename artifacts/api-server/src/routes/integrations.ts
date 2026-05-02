import { Router } from "express";
import { getCollections } from "@workspace/db";
import { CreateFoodListingBody, LoginBody } from "@workspace/api-zod";
import { createFoodListing } from "../services/food-listings.service";

const router = Router();

function verifyBotSecret(provided: string | undefined) {
  const expected = process.env.TELEGRAM_BOT_SECRET;
  if (!expected) {
    return {
      ok: false as const,
      status: 503,
      error: "Bot secret not configured",
    };
  }

  if (!provided || provided !== expected) {
    return { ok: false as const, status: 401, error: "Unauthorized" };
  }

  return { ok: true as const };
}

router.post("/telegram/listings", async (req, res) => {
  const secretCheck = verifyBotSecret(
    req.headers["x-bot-secret"] as string | undefined,
  );
  if (!secretCheck.ok) {
    res.status(secretCheck.status).json({ error: secretCheck.error });
    return;
  }

  const donorEmail = req.body?.donorEmail;
  const donorEmailCheck = LoginBody.shape.email.safeParse(donorEmail);
  if (!donorEmailCheck.success) {
    res.status(400).json({ error: "Invalid donorEmail" });
    return;
  }

  const listingCheck = CreateFoodListingBody.safeParse(req.body);
  if (!listingCheck.success) {
    res
      .status(400)
      .json({ error: "Invalid listing", details: listingCheck.error });
    return;
  }

  const { users } = await getCollections();
  const donor = await users.findOne({
    email: donorEmailCheck.data,
    role: "donor",
  });
  if (!donor) {
    res.status(404).json({ error: "Donor account not found" });
    return;
  }

  const result = await createFoodListing(req.body, donor.id);
  if (!result.ok) {
    res
      .status(result.status)
      .json({ error: result.error, details: result.details });
    return;
  }

  res.status(201).json({
    source: "telegram",
    listing: result.listing,
  });
});

export default router;
