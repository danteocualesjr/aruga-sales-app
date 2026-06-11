import { Router, type IRouter } from "express";
import healthRouter from "./health";
import leadsRouter from "./leads";
import unitsRouter from "./units";
import analyticsRouter from "./analytics";
import chatRouter from "./chat";

const router: IRouter = Router();

router.use(healthRouter);
router.use(leadsRouter);
router.use(unitsRouter);
router.use(analyticsRouter);
router.use(chatRouter);

export default router;
