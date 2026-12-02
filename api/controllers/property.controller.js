import Property from "../models/property.model.js";
import { errorHandler } from "../utility/error.js";
import { escapeRegex, intParam, safeSort } from "../utility/query.js";

export const createProperty = async (req, res, next) => {
  try {
    // The owner is whoever is signed in, never a userRef sent by the client.
    const property = await Property.create({ ...req.body, userRef: req.user.id });
    return res.status(201).json(property);
  } catch (error) {
    next(error);
  }
};

export const deleteProperty = async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id);

    if (!property) {
      return next(errorHandler(404, "Property not found"));
    }

    if (req.user.id !== property.userRef) {
      return next(
        errorHandler(401, "You can only delete your own property listings")
      );
    }

    await Property.findByIdAndDelete(req.params.id);
    res.status(200).json("Property has been deleted");
  } catch (error) {
    next(error);
  }
};

export const updateProperty = async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id);

    if (!property) {
      return next(errorHandler(404, "Property not found"));
    }

    if (req.user.id !== property.userRef) {
      return next(
        errorHandler(401, "You can only update your own property listings")
      );
    }

    // Ownership can't be handed to someone else through an update.
    const { userRef: _userRef, _id: _ignoredId, ...changes } = req.body;
    const updatedProperty = await Property.findByIdAndUpdate(
      req.params.id,
      changes,
      { new: true, runValidators: true }
    );
    res.status(200).json(updatedProperty);
  } catch (error) {
    next(error);
  }
};

export const getProperty = async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id);

    if (!property) {
      return next(errorHandler(404, "property not found"));
    }

    res.status(200).json(property);
  } catch (error) {
    next(error);
  }
};

/** "true" filters on the flag; anything else (missing, "false") means either. */
const flag = (value) => (value === "true" ? true : { $in: [false, true] });

export const getProperties = async (req, res, next) => {
  try {
    const limit = intParam(req.query.limit, 9, 50) || 9;
    const startIndex = intParam(req.query.startIndex, 0, 10000);

    let type = req.query.type;
    if (type !== "sale" && type !== "rent") {
      type = { $in: ["sale", "rent"] };
    }

    const searchTerm = escapeRegex(String(req.query.searchTerm || "").slice(0, 100));

    const properties = await Property.find({
      name: { $regex: searchTerm, $options: "i" },
      offer: flag(req.query.offer),
      furnished: flag(req.query.furnished),
      parking: flag(req.query.parking),
      type,
    })
      .sort(safeSort(req.query.sort, req.query.order))
      .limit(limit)
      .skip(startIndex);

    return res.status(200).json(properties);
  } catch (error) {
    next(error);
  }
};
