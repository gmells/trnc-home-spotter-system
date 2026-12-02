import jwt from "jsonwebtoken";

import { errorHandler } from "./error.js";

export const verifyToken = (req, res, next) => {
  const token = req.cookies.access_token;

  if (!token) return next(errorHandler(401, "Unauthorized"));

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) return next(errorHandler(403, "Forbidden"));

    req.user = user;
    next();
  });
};

const SESSION_DAYS = 7;

/** Signs the user in: a JWT in an httpOnly cookie that expires with it. */
export const setSession = (res, userId) => {
  const token = jwt.sign({ id: String(userId) }, process.env.JWT_SECRET, {
    expiresIn: `${SESSION_DAYS}d`,
  });
  return res.cookie("access_token", token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: SESSION_DAYS * 24 * 60 * 60 * 1000,
  });
};

