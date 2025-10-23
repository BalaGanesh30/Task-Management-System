import User, { IUser } from "../models/user.model";
import AppError from "../utils/appError";
import {
  generateAccessToken,
  generateRefreshToken,
  Payload,
} from "../utils/generateToken";

export const registerUser = async (data: Partial<IUser>) => {
  const newUser = await User.create(data);

  const payload: Payload = { id: newUser._id.toString(), role: newUser.role };

  const accessToken = generateAccessToken(payload);
  const refreshToken = generateRefreshToken(payload);

  return { user: newUser, accessToken, refreshToken };
};

export const loginUser = async (email: string, password: string) => {
  if (!email || !password) {
    throw new AppError("Please provide email and password!", 400);
  }

  const user = await User.findOne({ email }).select("+password");
  if (!user || !(await user.correctPassword(password))) {
    throw new AppError("Incorrect email or password", 401);
  }

  const payload: Payload = { id: user._id.toString(), role: user.role };

  const accessToken = generateAccessToken(payload);
  const refreshToken = generateRefreshToken(payload);

  return { user, accessToken, refreshToken };
};

export const updateUserPassword = async (
  userId: string,
  currentPassword: string,
  newPassword: string
): Promise<IUser> => {
  const user = await User.findById(userId).select("+password");
  if (!user) throw new AppError("User not found", 404);

  const isCorrect = await user.correctPassword(currentPassword);
  if (!isCorrect) throw new AppError("Current password is incorrect", 401);

  user.password = newPassword;
  await user.save();

  return user;
};
