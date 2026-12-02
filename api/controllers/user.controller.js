import bcryptjs from "bcryptjs";
import User from "../models/user.model.js";
import { errorHandler } from "../utility/error.js";
import Property from "../models/property.model.js";

export const test = (req, res) => {
  res.json({ message: "API route is working!" });
};

export const updateUser = async (req, res, next) => {
  if (req.user.id !== req.params.id)
    return next(
      errorHandler(401, "Update access granted to User's own account Only")
    );
  try {
    const update = {};
    for (const key of ["username", "email", "avatar"]) {
      if (req.body[key]) update[key] = req.body[key];
    }
    if (req.body.password) {
      update.password = bcryptjs.hashSync(String(req.body.password), 10);
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      { $set: update },
      { new: true }
    );
    if (!updatedUser) return next(errorHandler(404, "User not found!"));

    const { password: _password, ...rest } = updatedUser._doc;

    res.status(200).json(rest);
  } catch (error) {
    if (error.code === 11000) return next(errorHandler(409, "That username or email is already taken"));
    next(error);
  }
};

export const deleteUser = async (req, res, next) => {
  if (req.user.id !== req.params.id)
    return next(
      errorHandler(401, "Delete access granted to User's own account Only")
    );
  try {
    await User.findByIdAndDelete(req.params.id);
    res.clearCookie("access_token");
    res.status(200).json("User has been deleted!");
  } catch (error) {
    next(error);
  }
};

export const getUserProperties = async (req, res, next) => {
  if (req.user.id === req.params.id) {
    try {
      const properties = await Property.find({ userRef: req.params.id });
      res.status(200).json(properties);
    } catch (error) {
      next(error);
    }
  } else {
    return next(
      errorHandler(401, "You can only view your own property listing!")
    );
  }
};

/** A user's public card: never the password hash. Email is shown so a tenant can contact the landlord. */
export const getUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select("username email avatar");

    if (!user) return next(errorHandler(404, "User not found!"));

    res.status(200).json(user);
  } catch (error) {
    next(error);
  }
};
