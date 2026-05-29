const express = require("express");
const passport = require("passport");
const jwt = require("jsonwebtoken");

const router = express.Router();

const {
    register,
    login,
} = require("../controllers/authController");

router.post("/register", register);
router.post("/login", login);

const createToken = (user) => {
    return jwt.sign(
        {
            id: user.id,
            role: user.role || "user",
        },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
    );
};

const redirectWithUser = (res, token, user) => {
    const userData = encodeURIComponent(
        JSON.stringify({
            id: user.id,
            full_name: user.full_name || user.name || "",
            name: user.name || user.full_name || "",
            email: user.email,
            avatar: user.avatar || user.picture || null,
            role: user.role || "user",
        })
    );

    res.redirect(
        `http://localhost:5173/oauth-success?token=${token}&user=${userData}`
    );
};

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
        const token = createToken(req.user);

        redirectWithUser(res, token, req.user);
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
        const token = createToken(req.user);

        redirectWithUser(res, token, req.user);
    }
);

module.exports = router;