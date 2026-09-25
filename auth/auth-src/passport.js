import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import bcrypt from "bcrypt";
import { prisma } from "./lib/prisma.js";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";

const localStrategy =  passport.use(new LocalStrategy(
    { usernameField: 'email',passwordField: "password"},async (email, password, done) => {
        try {
            const user = await prisma.users.findFirst({
                where: {
                    email: email
                }
            });

            if (!user) {
                return done(null, false, { message: 'Incorrect email.' });
            }

            // Here you would typically compare the hashed password
            // For demonstration purposes, we are assuming the password is stored in plain text
            const valid = await bcrypt.compare(password, user.password_hash);

            if (!valid) {
                return done(null, false, { message: 'Incorrect password.' });
            }

            return done(null, user);
        } catch (err) {
            return done(err);
        }
    }
));

// passport.use(new GoogleStrategy(
//     {
//         clientID: process.env.GOOGLE_CLIENT_ID,
//         clientSecret: process.env.GOOGLE_CLIENT_SECRET,
//         callbackURL: "/auth/google/callback"
//     },
//     async (accessToken, refreshToken, profile, done) => {
//         try {
//             const email = profile.emails?.[0]?.value ?? null;
//             const username = `google_${profile.id}`;

//             const existingUser = email
//                 ? await prisma.users.findUnique({ where: { email } })
//                 : null;

//             const user = existingUser
//                 ? await prisma.users.update({
//                     where: { id: existingUser.id },
//                     data: { email_verified: true }
//                 })
//                 : await prisma.users.create({
//                     data: {
//                         email,
//                         username,
//                         password_hash: await bcrypt.hash(crypto.randomUUID(), 10),
//                         email_verified: true
//                     }
//                 });

//             return done(null, user);
//         } catch (err) {
//             return done(err);
//         }
//     }
// ));


passport.use(
    new GoogleStrategy(
        {
            clientID: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
            callbackURL: process.env.GOOGLE_CALLBACK_URL
        },

        async (accessToken, refreshToken, profile, done) => {
            try {
                const googleId = profile.id;
                const email = profile.emails?.[0]?.value;
                const displayName = profile.displayName;

                if (!email) {
                    return done(null, false);
                }

                // 1. Look for an existing Google account
                let user = await prisma.users.findFirst({
                    where: {
                        google_id: googleId
                    }
                });

                // 2. If not found, check whether this email already exists
                if (!user) {
                    user = await prisma.users.findFirst({
                        where: {
                            email
                        }
                    });
                }

                // 3. Create user if necessary
                if (!user) {
                    user = await prisma.users.create({
                        data: {
                            email,
                            google_id: googleId,
                            username: displayName
                        }
                    });
                }

                return done(null, user);
            } catch (err) {
                return done(err);
            }
        }
    )
);



export default passport;
export { localStrategy };
