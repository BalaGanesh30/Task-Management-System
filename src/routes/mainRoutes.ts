import { Router } from "express";
import authRoutes from "./otpRoutes";
import todoRoutes from "./todoRoutes";
import authUserRoutes from "./authRoutes";

const routes = [authRoutes, todoRoutes, authUserRoutes];

const mainRouter = Router();

routes.forEach((route) => {
  mainRouter.use(route.path, route.router);
});

export default mainRouter;
