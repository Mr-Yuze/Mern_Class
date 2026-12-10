const express = require("express");
const cors = require("cors");

const connectDB = require("./config/db");
const dotenv = require("dotenv");
dotenv.config();

const userRoutes = require("./routes/userRoutes");
const authRoutes = require("./routes/authRoutes");
const taskRoutes = require("./routes/taskRoutes");
const teamRoutes = require("./routes/teamRoutes");
const projectRoutes = require("./routes/projectRoutes");
const errorhandling = require("./middleware/errorhandlingmiddleware");
const ratelimit = require("./middleware/ratelimitmiddleware");

const app = express();

const allowedorigins = [
    "http://localhost:5173",
    "http://localhost:4173",
    "http://127.0.0.1:5173",
    "http://127.0.0.1:4173",
    "https://mern-class-sigma.vercel.app"
];

const corsOptions = {
    origin: function(origin, callback) {
        if (!origin) {
            return callback(null, true);
        }

        if (
            allowedorigins.includes(origin) ||
            /^https:\/\/mern-class-[a-z0-9-]+\.vercel\.app$/.test(origin)
        ) {
            callback(null, true);
        } else {
            callback(new Error("Not allowed by CORS"));
        }
    },
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
    allowedHeaders: ["Content-Type", "Authorization"]
};

app.use(cors(corsOptions));
app.use(express.json());

app.use(async (req, res, next) => {
    try {
        await connectDB();
        next();
    } catch (error) {
        console.log("Database connection failed:", error.message);
        res.status(500).json({
            success: false,
            message: "Database connection failed"
        });
    }
});

app.use("/api/auth", ratelimit, authRoutes);
app.use("/api/users", ratelimit, userRoutes);
app.use("/api/tasks", ratelimit, taskRoutes);
app.use("/api/teams", teamRoutes);
app.use("/api/projects", projectRoutes);

app.use(errorhandling);

module.exports = app;
