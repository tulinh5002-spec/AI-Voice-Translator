const passport = require("passport");
const GoogleStrategy = require("passport-google-oauth20").Strategy;
const FacebookStrategy = require("passport-facebook").Strategy;
const db = require("./db");
require("dotenv").config();

const saveOAuthUser = (userData, done) => {
    const { fullName, email, provider, providerId, avatar } = userData;

    const checkProviderSql = `
    SELECT * FROM users
    WHERE provider = ? AND provider_id = ?
  `;

    db.query(checkProviderSql, [provider, providerId], (err, result) => {
        if (err) return done(err, null);

        if (result.length > 0) {
            return done(null, result[0]);
        }

        const checkEmailSql = `
      SELECT * FROM users
      WHERE email = ?
    `;

        db.query(checkEmailSql, [email], (err, emailResult) => {
            if (err) return done(err, null);

            if (emailResult.length > 0 && email) {
                const user = emailResult[0];

                const updateSql = `
          UPDATE users
          SET provider = ?, provider_id = ?, avatar = ?
          WHERE id = ?
        `;

                db.query(
                    updateSql,
                    [provider, providerId, avatar, user.id],
                    (err) => {
                        if (err) return done(err, null);

                        return done(null, {
                            ...user,
                            provider,
                            provider_id: providerId,
                            avatar,
                        });
                    }
                );

                return;
            }

            const finalEmail =
                email || `${provider}_${providerId}@oauth.local`;

            const insertSql = `
        INSERT INTO users
        (full_name, email, password, provider, provider_id, avatar)
        VALUES (?, ?, ?, ?, ?, ?)
      `;

            db.query(
                insertSql,
                [fullName, finalEmail, null, provider, providerId, avatar],
                (err, data) => {
                    if (err) return done(err, null);

                    return done(null, {
                        id: data.insertId,
                        full_name: fullName,
                        email: finalEmail,
                        provider,
                        provider_id: providerId,
                        avatar,
                    });
                }
            );
        });
    });
};

passport.use(
    new GoogleStrategy(
        {
            clientID: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
            callbackURL: "http://localhost:5000/api/auth/google/callback",
        },
        (accessToken, refreshToken, profile, done) => {
            const email = profile.emails?.[0]?.value;
            const avatar = profile.photos?.[0]?.value;

            saveOAuthUser(
                {
                    fullName: profile.displayName,
                    email,
                    provider: "google",
                    providerId: profile.id,
                    avatar,
                },
                done
            );
        }
    )
);

passport.use(
    new FacebookStrategy(
        {
            clientID: process.env.FACEBOOK_APP_ID,
            clientSecret: process.env.FACEBOOK_APP_SECRET,
            callbackURL: "http://localhost:5000/api/auth/facebook/callback",
            profileFields: ["id", "displayName", "photos", "email"],
        },
        (accessToken, refreshToken, profile, done) => {
            const providerId = profile.id;
            const fullName = profile.displayName || "Facebook User";
            const email = profile.emails?.[0]?.value || null;
            const avatar = profile.photos?.[0]?.value || "";

            saveOAuthUser(
                {
                    fullName,
                    email,
                    provider: "facebook",
                    providerId,
                    avatar,
                },
                done
            );
        }
    )
);

module.exports = passport;