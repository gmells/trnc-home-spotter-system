import express from "express";
import mongoose from "mongoose";
import cookieParser from "cookie-parser";
import path from "path";
import userRouter from "./routes/user.route.js";
import chatRouter from "./routes/chat.route.js";
import authRouter from "./routes/auth.route.js";
import propertyRouter from "./routes/property.route.js";
import commentRouter from "./routes/comment.route.js";

/** The Express app without a database connection or a port, so tests can run it. */
export const createApp = () => {
  const _dirname = path.resolve();
  const app = express();

  app.use(express.json({ limit: "1mb" }));
  app.use(cookieParser());

  app.use("/api/user", userRouter);
  app.use("/api/auth", authRouter);
  app.use("/api/property", propertyRouter);
  app.use("/api/comment", commentRouter);
  app.use("/api/chat", chatRouter);

  // An unknown API path is a JSON 404, not the React page.
  app.use("/api", (req, res) => {
    res.status(404).json({ success: false, statusCode: 404, message: "Not found" });
  });

  app.use(express.static(path.join(_dirname, "/client/dist")));

  app.get("*", (req, res) => {
    res.sendFile(path.join(_dirname, "client", "dist", "index.html"));
  });

  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    // A malformed id (e.g. /api/property/get/abc) is a 404, not a 500.
    if (err instanceof mongoose.Error.CastError) {
      return res.status(404).json({ success: false, statusCode: 404, message: "Not found" });
    }
    const statusCode = err.statusCode || (err.name === "ValidationError" ? 400 : 500);
    const message = statusCode === 500 ? "Internal Server Error" : err.message;
    if (statusCode === 500) console.error(err);
    return res.status(statusCode).json({
      success: false,
      statusCode,
      message,
    });
  });

  return app;
};
