const express = require("express");
const path = require("path");
const cookieParser = require("cookie-parser");
const logger = require("morgan");
const cors = require("cors");

const indexRouter = require("./routes/index");
const restaurantsRouter = require("./routes/restaurants");
const starredRestaurantsRouter = require("./routes/starredRestaurants");

const app = express();

/** CORS */
const isProd = process.env.NODE_ENV === "production";

if (!isProd) {
  // Development: be permissive so localhost ports don't fight us
  app.use(cors({ origin: true, credentials: true }));
} else {
  // Production: restrict by allowlist and (optionally) Netlify pattern
  const ALLOW = (process.env.CORS_ORIGINS || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const allowPattern = /^https:\/\/[a-z0-9-]+\.netlify\.app$/i;

  app.use(
    cors({
      credentials: true,
      origin(origin, cb) {
        if (!origin) return cb(null, true); // curl / server-to-server
        if (ALLOW.includes(origin)) return cb(null, true);
        if (allowPattern.test(origin)) return cb(null, true);
        return cb(new Error("Not allowed by CORS"));
      },
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization"],
    })
  );
}
// Always answer preflight
app.options("*", cors());

app.use(logger("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, "public")));

// (Optional) quick health check
app.get("/health", (_req, res) => res.json({ ok: true }));

app.use("/", indexRouter);
app.use("/restaurants/starred", starredRestaurantsRouter);
app.use("/restaurants", restaurantsRouter);

module.exports = app;
