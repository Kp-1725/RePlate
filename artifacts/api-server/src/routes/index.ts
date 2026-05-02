import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import usersRouter from "./users";
import foodListingsRouter from "./food-listings";
import requestsRouter from "./requests";
import deliveriesRouter from "./deliveries";
import matchesRouter from "./matches";
import dashboardRouter from "./dashboard";
import foodbridgeRouter from "./foodbridge";
import expiryRouteRouter from "./expiry-route";
import foodclockRouter from "./foodclock";
import integrationsRouter from "./integrations";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/auth", authRouter);
router.use("/users", usersRouter);
router.use("/food-listings", foodListingsRouter);
router.use("/requests", requestsRouter);
router.use("/deliveries", deliveriesRouter);
router.use("/matches", matchesRouter);
router.use("/dashboard", dashboardRouter);
router.use("/foodbridge", foodbridgeRouter);
router.use("/expiry-route", expiryRouteRouter);
router.use("/foodclock", foodclockRouter);
router.use("/integrations", integrationsRouter);

export default router;
