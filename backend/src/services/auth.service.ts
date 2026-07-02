import bcrypt from "bcryptjs";
import User from "../models/User.model";
import { ApiError } from "../utils/ApiError";
import { generateAccessToken } from "../utils/generateToken";

export const registerUser = async (
  name: string,
  email: string,
  password: string
) => {

  // check existing user
  const existingUser = await User.findOne({ email });

  if (existingUser) {
    throw new ApiError("User already exists", 409);
  }

  // hash password
  const passwordHash = await bcrypt.hash(password, 10);

  // create user
  const user = await User.create({
    name,
    email,
    passwordHash,
  });
  const safeUser = {
    _id: user._id,
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };

  // generate jwt
  const token = generateAccessToken(user._id.toString());

  return {
    user: safeUser,
    token,
  };
};

export const loginUser = async (
  email: string,
  password: string
) => {

  // email se user dhoondo
  const user = await User.findOne({ email })
    .select("+passwordHash");

  if (!user) {
    throw new ApiError("Invalid email or password", 401);
  }

  // password compare
  const isPasswordCorrect = await bcrypt.compare(
    password,
    user.passwordHash
  );

  if (!isPasswordCorrect) {
    throw new ApiError("Invalid email or password", 401);
  }

  // token generate
  const token = generateAccessToken(user._id.toString());

  // safe user object
  const safeUser = {
    _id: user._id,
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };

  return {
    user: safeUser,
    token,
  };
};

export const getCurrentUser = async (userId: string) => {

  const user = await User.findById(userId)
    .select("-passwordHash");

  if (!user) {
    throw new ApiError("User not found", 404);
  }

  return user;
};