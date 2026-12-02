import Comment from "../models/comment.model.js";
import User from "../models/user.model.js";
import { errorHandler } from "../utility/error.js";

export const createComment = async (req, res, next) => {
  try {
    const message = String(req.body.message || "").trim();
    if (!message) return next(errorHandler(400, "Write a comment first"));
    // Author details come from the signed-in account, not from the request.
    const author = await User.findById(req.user.id).select("username avatar");
    if (!author) return next(errorHandler(401, "Unauthorized"));
    const comment = await Comment.create({
      propertyRef: req.body.propertyRef,
      message: message.slice(0, 2000),
      userRef: req.user.id,
      username: author.username,
      avatar: author.avatar,
    });
    return res.status(201).json(comment);
  } catch (error) {
    next(error);
  }
};

export const deleteComment = async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.id);

    if (!comment) {
      return next(errorHandler(404, "Comment not found"));
    }

    if (req.user.id !== comment.userRef) {
      return next(errorHandler(401, "You can only delete your own comment"));
    }

    await Comment.findByIdAndDelete(req.params.id);
    res.status(200).json("Comment has been deleted");
  } catch (error) {
    next(error);
  }
};

export const updateComment = async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.id);

    if (!comment) {
      return next(errorHandler(404, "Comment not found"));
    }

    if (req.user.id !== comment.userRef) {
      return next(errorHandler(401, "You can only edit your own comment"));
    }

    const message = String(req.body.message || "").trim();
    if (!message) return next(errorHandler(400, "Write a comment first"));
    const updatedComment = await Comment.findByIdAndUpdate(
      req.params.id,
      { message: message.slice(0, 2000) },
      { new: true }
    );
    res.status(200).json(updatedComment);
  } catch (error) {
    next(error);
  }
};

export const getComment = async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.id);

    if (!comment) {
      return next(errorHandler(404, "comment not found"));
    }

    res.status(200).json(comment);
  } catch (error) {
    next(error);
  }
};

/** A property's comments, oldest first. No comments is an empty list, not an error. */
export const getComments = async (req, res, next) => {
  try {
    const comments = await Comment.find({ propertyRef: req.params.propertyId }).sort("createdAt");
    res.status(200).json(comments);
  } catch (error) {
    next(error);
  }
};
