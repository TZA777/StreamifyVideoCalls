import jwt from "jsonwebtoken";
import User from "../models/User.js";

export const protectRoute = async (req, res, next) => {
  try {
    const token = req.cookies.jwt;

    //check if token is present in req
    if (!token) {
      res.status(400).json({ message: "No token provided" });
    }

    //verify
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    //if invalid
    if (!decoded) {
      return res.status(401).json({ message: "Invalid token" });
    }

    const user = await User.findById(decoded.id).select("-password"); //"-password" helps in sending password to client
    //user not found in DB
    if (!user) {
      return res.status(401).json({ message: "unauthorized-user not fount " });
    }

    //user found and valid token ---sending user-----next() will take care   
    req.user = user;

    next();
  } catch (error) {
    console.log("error in protectRoute middelware", error);
    return res.status(500).json({ message: "Internal server" });
  }
};
