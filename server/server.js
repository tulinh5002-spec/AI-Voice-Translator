const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");

dotenv.config();

require("./config/db");

const passport = require("passport");
require("./config/passport");

const authRoutes = require("./routes/authRoutes");

const app = express();

app.use(cors());
app.use(express.json());
app.use(passport.initialize());

app.use("/api/auth", authRoutes);
app.use("/api/speech", require("./routes/speechRoutes"));
app.use("/api/translate", require("./routes/translateRoutes"));
app.use("/api/tts", require("./routes/ttsRoutes"));
app.use("/uploads", express.static("uploads"));


app.get("/", (req, res) => {
    res.send("Server is running");
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});