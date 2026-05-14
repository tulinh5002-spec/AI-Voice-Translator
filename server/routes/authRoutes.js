const express = require("express");
const router = express.Router();

const {
    register,
    login,
} = require("../controllers/authController");

router.post("/register", register);
router.post("/login", login);

module.exports = router;
const passport = require("passport");
const jwt = require("jsonwebtoken");

router.get(
    "/google",
    passport.authenticate("google", {
        scope: ["profile", "email"],
    })
);

router.get(
    "/google/callback",
    passport.authenticate("google", {
        session: false,
        failureRedirect: "http://localhost:5173/",
    }),
    (req, res) => {
        const token = jwt.sign(
            { id: req.user.id },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );

        res.redirect(`http://localhost:5173/oauth-success?token=${token}`);
    }
);

router.get(
    "/facebook",
    passport.authenticate("facebook", {
        scope: ["email"],
    })
);

router.get(
    "/facebook/callback",
    passport.authenticate("facebook", {
        session: false,
        failureRedirect: "http://localhost:5173/",
    }),
    (req, res) => {
        const token = jwt.sign(
            { id: req.user.id },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );

        res.redirect(`http://localhost:5173/oauth-success?token=${token}`);
    }
);