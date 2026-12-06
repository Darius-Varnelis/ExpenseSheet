import express from "express";
import { prisma } from "./lib/prisma.js";
import sheetRouter from "./routes/sheetRoutes.js";
import expenseRouter from "./routes/expenseRoutes.js";
import categoryRouter from "./routes/categoryRoutes.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { ExpressAuth } from "@auth/express";
import { authConfig } from "./config/auth.js";
import { requireAuth } from "./middleware/requireAuth.js";
import cors from "cors";
const app = express();
app.use("/auth", (req, res, next) => {
  if (process.env.CLIENT_URL && !process.env.CLIENT_URL.includes("localhost")) {
    req.headers.host = new URL(process.env.CLIENT_URL).host;
  }
  next();
});
app.set("trust proxy", true);
const port = process.env.PORT || 3000;

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  }),
);
app.use(express.json());
app.use("/api/sheets", requireAuth, sheetRouter);
app.use("/api/expenses", requireAuth, expenseRouter);
app.use("/api/categories", requireAuth, categoryRouter);
app.use("/auth", ExpressAuth(authConfig));

app.get("/", (req, res) => {
  res.send("Hello World!");
});

app.get("/api/test", async (req, res) => {
  try {
    const userCount = await prisma.user.count();
    res.json({ status: "ok", users: userCount });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.use(errorHandler);

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});
