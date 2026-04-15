import jwt from "jsonwebtoken";

const REFRESH_SECRET = "refresh123";

export const verifyToken = (req, res, next) => {
  const token = req.cookies.refreshToken;

  if (!token) {
    return res.status(401).send({ msg: "No token" });
  }

  jwt.verify(token, REFRESH_SECRET, (err, user) => {
    if (err) {
      return res.status(403).send({ msg: "Invalid token" });
    }

    req.user = user;
    next();
  });
};