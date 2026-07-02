import jwt, { Secret, SignOptions } from "jsonwebtoken";

export const generateAccessToken = (userId: string): string => {
  const secret: Secret = process.env.JWT_SECRET as Secret;

  const options: SignOptions = {
    expiresIn: "15m",
  };

  return jwt.sign({ userId }, secret, options);
};