import jwt from "jsonwebtoken";
import User from "../models/User.js";

const protect = async (req, res, next) => {
  const token = req.cookies.jwt;

  if (!token) {
    return res.status(401).send("You are not logged in");
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id).select("-password");

    if (!user) {
      return res.status(401).send("Not authorized");
    }

    if (user.status !== "active") {
      return res.status(403).send(`Account is ${user.status}`);
    }

    req.user = user;
    next();
  } catch (error) {
    res.status(401).send("Not authorized");
  }
};

export default protect;
