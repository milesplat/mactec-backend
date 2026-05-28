import jwt from "jsonwebtoken";

import User from "../models/User.model.js";

export const protectRoute =
async (req, res, next) => {

  try {

    // get token from headers
    const authHeader =
      req.headers.authorization;

    if (
      !authHeader ||
      !authHeader.startsWith(
        "Bearer "
      )
    ) {

      return res.status(401).json({

        message:
          "No token, authorization denied",

      });

    }

    //extract token
    const token =
      authHeader.split(" ")[1];

    if (!token) {

      return res.status(401).json({

        message:
          "Invalid token",

      });

    }

    // verify token
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    // fetch full user from DB
    const user =
      await User.findById(
        decoded.id
      );

    if (!user) {

      return res.status(404).json({

        message:
          "User not found",

      });

    }

    // Check banned status
    if (user.isBanned) {

      // temporary ban expired
      if (
        user.banExpiresAt &&
        user.banExpiresAt <
          new Date()
      ) {

        user.isBanned = false;

        user.banExpiresAt = null;

        user.banReason = null;

        await user.save();

      }

      else {

        return res.status(403).json({

          message:
            "Your account has been banned",

        });

      }

    }

    // attach user to request
    req.user = user;

    // continue
    next();

  } catch (error) {

    console.error(error);

    return res.status(401).json({

      message:
        "Token is not valid",

    });

  }

};