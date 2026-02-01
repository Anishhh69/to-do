import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

/* Generate JWT & set cookie */
const generateToken = (res, id) => {
  const token = jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: "30d",
  });

  res.cookie("jwt", token, {
    httpOnly: true,
    secure: false, // set true in production
    sameSite: "strict",
    maxAge: 30 * 24 * 60 * 60 * 1000,
  });
};

/* REGISTER */
export const registerUser = async (req, res) => {
  const { name, email, password } = req.body;

  const userExists = await User.findOne({ email });
  if (userExists) {
    return res.status(400).send("User already exists");
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const user = await User.create({
    name,
    email,
    password: hashedPassword,
  });

  generateToken(res, user._id);

  res.status(201).send({
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
  });
    //res.status(201).send("User registered successfully");
};

/* LOGIN */
export const loginUser = async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });

  if (!user) {
    return res.status(400).send("Invalid email or password");
  }

  if (user.status !== "active") {
    return res.status(403).send(`Account is ${user.status}`);
  }

  const isMatch = await bcrypt.compare(password, user.password);

  if (!isMatch) {
    return res.status(400).send("Invalid email or password");
  }

  const token = jwt.sign(
    { id: user._id },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );

  res.cookie("jwt", token, {
    httpOnly: true,
    secure: false,
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
  res.status(200).send("Logged in successfully");
};

/* PROFILE */
export const getUserProfile = async (req, res) => {
//   res.send({
//     _id: req.user._id,
//     name: req.user.name,
//     email: req.user.email,
//     role: req.user.role,
//     createdAt: req.user.createdAt,
//   });
const user = req.user
res.send(user)
};

/* GET ALL USERS (ADMIN) */
export const getAllUsers = async (req, res) => {
  const users = await User.find().select("-password");
  res.send(users);
};

/* DELETE USER (ADMIN) */
export const deleteUser = async (req, res) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    return res.status(404).send("User not found");
  }

  await user.deleteOne();
  res.send("User deleted successfully");
};

/* UPDATE PROFILE */
export const updateUserProfile = async (req, res) => {
  const user = await User.findById(req.user._id);

  if (!user) {
    return res.status(404).send("User not found");
  }

  user.name = req.body.name || user.name;
  user.email = req.body.email || user.email;

  const updatedUser = await user.save();

  res.send({
    _id: updatedUser._id,
    name: updatedUser.name,
    email: updatedUser.email,
    role: updatedUser.role,
  });
};

/* CHANGE PASSWORD */
export const changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id);

  if (!user) {
    return res.status(404).send("User not found");
  }

  const isMatch = await bcrypt.compare(currentPassword, user.password);

  if (!isMatch) {
    return res.status(401).send("Current password is incorrect");
  }

  user.password = await bcrypt.hash(newPassword, 10);
  await user.save();

  res.send("Password changed successfully");
};

/* UPDATE USER STATUS (ADMIN) */
export const updateUserStatus = async (req, res) => {
  const { status } = req.body;

  const user = await User.findById(req.params.id);
  if (!user) {
    return res.status(404).send("User not found");
  }

  user.status = status;
  await user.save();

  res.send(`User status updated to ${status}`);
};

/* UPDATE USER ROLE (ADMIN) */
export const updateUserRole = async (req, res) => {
  const { role } = req.body;

  const user = await User.findById(req.params.id);
  if (!user) {
    return res.status(404).send("User not found");
  }

  user.role = role;
  await user.save();

  res.send(`User role updated to ${role}`);
};



/* LOGOUT */
export const logoutUser = (req, res) => {
  res.cookie("jwt", "", { maxAge: 1 });
  res.send("Logged out successfully");
};
