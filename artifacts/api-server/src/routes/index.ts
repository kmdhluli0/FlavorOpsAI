import { Router, type IRouter } from "express";
import healthRouter from "./health";
import restaurantsRouter from "./restaurants";
import marketersRouter from "./marketers";
import reservationsRouter from "./reservations";
import analyticsRouter from "./analytics";
import customersRouter from "./customers";
import deliveryRouter from "./delivery";
import emailsRouter from "./emails";
import aiRouter from "./ai";
import paymentRouter from "./payment";

const router: IRouter = Router();

router.use(healthRouter);
router.use(restaurantsRouter);
router.use(marketersRouter);
router.use(reservationsRouter);
router.use(analyticsRouter);
router.use(customersRouter);
router.use(deliveryRouter);
router.use(emailsRouter);
router.use(aiRouter);
router.use(paymentRouter);

export default router;
