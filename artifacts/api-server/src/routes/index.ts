import { Router, type IRouter } from "express";
import healthRouter from "./health";
import stationsRouter from "./stations";
import authRouter from "./auth";
import bookingsRouter from "./bookings";
import adminRouter from "./admin";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/stations", stationsRouter);
router.use("/auth", authRouter);
router.use("/bookings", bookingsRouter);
router.use("/admin", adminRouter);

export default router;
