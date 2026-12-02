import express from "express";

import { verifyToken } from "../utility/verification.js";

import {
  startChat,
  listChats,
  sendMessage,
  getChatById,
} from "../controllers/chat.controller.js";

const router = express.Router();

// Every chat route needs a signed-in user; the user id always comes from the session cookie.
router.use(verifyToken);
router.get("/", listChats);
router.post("/start", startChat);
router.get("/:chatId", getChatById);
router.post("/:chatId/message", sendMessage);

export default router;
