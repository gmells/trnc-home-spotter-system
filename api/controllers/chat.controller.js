import mongoose from "mongoose";
import Chat from "../models/chat.model.js";
import Property from "../models/property.model.js";
import { errorHandler } from "../utility/error.js";

const isParticipant = (chat, userId) =>
  chat.participants.some((p) => String(p._id ?? p) === String(userId));

const withPeople = (query) =>
  query
    .populate("participants", "username avatar")
    .populate("property", "name imageUrls");

/**
 * Starts (or reopens) the private chat between the signed-in tenant and a property's landlord.
 * The landlord is the property's owner; neither id is taken from the request body.
 */
export const startChat = async (req, res, next) => {
  try {
    const { propertyId } = req.body;
    if (!mongoose.isValidObjectId(propertyId)) return next(errorHandler(400, "Invalid property"));
    const property = await Property.findById(propertyId);
    if (!property) return next(errorHandler(404, "Property not found"));
    const tenantId = req.user.id;
    const landlordId = property.userRef;
    if (String(landlordId) === String(tenantId)) {
      return next(errorHandler(400, "This is your own listing"));
    }
    const participants = [tenantId, landlordId].map((id) => new mongoose.Types.ObjectId(String(id)));
    let chat = await Chat.findOne({ property: property._id, participants: { $all: participants } });
    if (!chat) {
      chat = await Chat.create({ property: property._id, participants, messages: [] });
    }
    res.status(chat.messages.length ? 200 : 201).json(chat);
  } catch (error) {
    next(error);
  }
};

/** The signed-in user's chats, most recently active first, without the message bodies. */
export const listChats = async (req, res, next) => {
  try {
    const chats = await withPeople(
      Chat.find({ participants: new mongoose.Types.ObjectId(String(req.user.id)) })
        .select({ messages: { $slice: -1 }, property: 1, participants: 1, updatedAt: 1 })
        .sort({ updatedAt: -1 })
    );
    res.status(200).json(chats);
  } catch (error) {
    next(error);
  }
};

export const getChatById = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.chatId)) return next(errorHandler(404, "Chat not found"));
    const chat = await withPeople(Chat.findById(req.params.chatId));
    // A chat someone else is in looks the same as one that doesn't exist.
    if (!chat || !isParticipant(chat, req.user.id)) return next(errorHandler(404, "Chat not found"));
    res.status(200).json(chat);
  } catch (error) {
    next(error);
  }
};

/** Sends a message as the signed-in user, to the other participant of the chat. */
export const sendMessage = async (req, res, next) => {
  try {
    const content = String(req.body.content ?? "").trim();
    if (!content) return next(errorHandler(400, "Write a message first"));
    if (content.length > 2000) return next(errorHandler(400, "Messages are limited to 2000 characters"));
    if (!mongoose.isValidObjectId(req.params.chatId)) return next(errorHandler(404, "Chat not found"));
    const chat = await Chat.findById(req.params.chatId);
    if (!chat || !isParticipant(chat, req.user.id)) return next(errorHandler(404, "Chat not found"));
    const receiver = chat.participants.find((p) => String(p) !== String(req.user.id));
    chat.messages.push({
      sender: new mongoose.Types.ObjectId(String(req.user.id)),
      receiver,
      content,
    });
    await chat.save();
    const saved = await withPeople(Chat.findById(chat._id));
    res.status(201).json(saved);
  } catch (error) {
    next(error);
  }
};
