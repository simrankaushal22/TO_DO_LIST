import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import { connection } from "../config/dbConfig.js";

const ACCESS_SECRET = "access123";
const REFRESH_SECRET = "refresh123";

const cookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: false, 
};

// ================= SIGNUP =================
export const signup = async (req, res) => {
  const { email, password } = req.body;

  const db = await connection();
  const collection = db.collection("users");

  const hashedPassword = await bcrypt.hash(password, 10);

  await collection.insertOne({
    email,
    password: hashedPassword,
  });

  const accessToken = jwt.sign({ email }, ACCESS_SECRET, { expiresIn: "15m" });
  const refreshToken = jwt.sign({ email }, REFRESH_SECRET, { expiresIn: "7d" });

  res.cookie("accessToken", accessToken, {
    ...cookieOptions,
    maxAge: 15 * 60 * 1000,
  });

  res.cookie("refreshToken", refreshToken, {
    ...cookieOptions,
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  res.send({ success: true });
};

// ================= LOGIN =================
export const login = async (req, res) => {
  const { email, password } = req.body;

  const db = await connection();
  const collection = db.collection("users");

  const user = await collection.findOne({ email });

  if (!user) {
    return res.send({ success: false, msg: "User not found" });
  }

  const isMatch = await bcrypt.compare(password, user.password);

  if (!isMatch) {
    return res.send({ success: false, msg: "Wrong password" });
  }

  const accessToken = jwt.sign({ email }, ACCESS_SECRET, { expiresIn: "15m" });
  const refreshToken = jwt.sign({ email }, REFRESH_SECRET, { expiresIn: "7d" });

  res.cookie("accessToken", accessToken, {
    ...cookieOptions,
    maxAge: 15 * 60 * 1000,
  });

  res.cookie("refreshToken", refreshToken, {
    ...cookieOptions,
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  res.send({ success: true });
};

// ================= REFRESH TOKEN =================
export const refreshToken = (req, res) => {
  const token = req.cookies.refreshToken;

  if (!token) {
    return res.status(401).send({ success: false });
  }

  jwt.verify(token, REFRESH_SECRET, (err, user) => {
    if (err) return res.status(403).send({ success: false });

    const newAccessToken = jwt.sign({ email: user.email }, ACCESS_SECRET, {
      expiresIn: "15m",
    });

    res.cookie("accessToken", newAccessToken, {
      ...cookieOptions,
      maxAge: 15 * 60 * 1000,
    });

    res.send({ success: true });
  });
};

// ================= LOGOUT =================
export const logout = (req, res) => {
  res.clearCookie("accessToken");
  res.clearCookie("refreshToken");

  res.send({ success: true });
};
