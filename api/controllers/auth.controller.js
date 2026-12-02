import User from "../models/user.model.js";
import bcryptjs from "bcryptjs";
import { errorHandler } from "../utility/error.js";
import { setSession } from "../utility/verification.js";
import { verifyGoogleIdToken } from "../utility/firebase.js";

const publicUser = (user) => {
  const { password: _pass, ...rest } = user._doc;
  return rest;
};

export const signup = async (req, res, next) => {
  const { username, email, password } = req.body;
  if (!username || !email || !password || String(password).length < 6) {
    return next(errorHandler(400, "Username, email and a password of 6+ characters are required"));
  }
  const hashedPassword = bcryptjs.hashSync(String(password), 10);
  const newUser = new User({ username, email, password: hashedPassword });
  try {
    await newUser.save();
    res.status(201).json("user created successfully");
  } catch (error) {
    if (error.code === 11000) return next(errorHandler(409, "That username or email is already taken"));
    next(error);
  }
};

export const signin = async (req, res, next) => {
  const { email, password } = req.body;
  try {
    const validUser = await User.findOne({ email: String(email) });
    // One message for both cases, so the form doesn't reveal which emails have accounts.
    if (!validUser || !bcryptjs.compareSync(String(password), validUser.password))
      return next(errorHandler(401, "Invalid login details!"));
    setSession(res, validUser._id).status(200).json(publicUser(validUser));
  } catch (error) {
    next(error);
  }
};

/**
 * Google sign-in. The client sends the Firebase ID token from signInWithPopup; the server
 * verifies it with Google and takes the email from the token, never from the request body.
 */
export const google = async (req, res, next) => {
  try {
    const claims = await verifyGoogleIdToken(req.body.idToken);
    if (!claims?.email || claims.email_verified === false) {
      return next(errorHandler(401, "Google sign-in could not be verified"));
    }
    let user = await User.findOne({ email: claims.email });
    if (!user) {
      const generatedPassword =
        Math.random().toString(36).slice(-8) +
        Math.random().toString(36).slice(-8);
      const hashedPassword = bcryptjs.hashSync(generatedPassword, 10);
      const base = (claims.name || claims.email.split("@")[0]).split(" ").join("").toLowerCase();
      user = new User({
        username: base + Math.random().toString(36).slice(-4),
        email: claims.email,
        password: hashedPassword,
        ...(claims.picture ? { avatar: claims.picture } : {}),
      });
      await user.save();
    }
    setSession(res, user._id).status(200).json(publicUser(user));
  } catch (error) {
    next(error);
  }
};

export const signOut = async (req, res, next) => {
  try {
    res.clearCookie("access_token");
    res.status(200).json("Signed out");
  } catch (error) {
    next(error);
  }
};
