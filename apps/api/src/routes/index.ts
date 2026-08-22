import { Router } from "express";
import { authRouter } from "../modules/auth/auth.routes";
import { usersRouter } from "../modules/users/users.routes";
import { productsRouter } from "../modules/products/products.routes";
import { categoriesRouter } from "../modules/categories/categories.routes";
import { cartRouter } from "../modules/cart/cart.routes";
import { ordersRouter } from "../modules/orders/orders.routes";
import { healthRouter } from "../modules/health/health.routes";
import { uploadsRouter } from "../modules/uploads/uploads.routes";
import { brandsRouter } from "../modules/brands/brands.routes";
import { env } from "../config/env";

export const apiRouter = Router();

apiRouter.get("/", (_req, res) => {
  res.json({
    success: true,
    data: {
      name: `${env.store.name} API`,
      version: "v1",
      docs: "/api/v1 (see /docs/API.md)",
      support: env.store.supportPhone,
    },
  });
});

apiRouter.use("/health", healthRouter);
apiRouter.use("/auth", authRouter);
apiRouter.use("/users", usersRouter);
apiRouter.use("/products", productsRouter);
apiRouter.use("/categories", categoriesRouter);
  apiRouter.use("/brands", brandsRouter);
  apiRouter.use("/uploads", uploadsRouter);
apiRouter.use("/cart", cartRouter);
apiRouter.use("/orders", ordersRouter);
