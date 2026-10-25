import passport from "passport";
import { Strategy as JwtStrategy, ExtractJwt } from "passport-jwt";
import {Strategy as GoogleStrategy} from "passport-google-oauth20";
import { prisma } from "./prisma.js";
import bcrypt from "bcrypt";
import crypto from "node:crypto";
import dotenv from "dotenv";

dotenv.config();
const JWT_SECRET = process.env.JWT_SECRET;

passport.use(
    new JwtStrategy(
        {
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            secretOrKey: JWT_SECRET
        },
        async (payload, done) => {
            try {
                const user = await prisma.users.findUnique({
                    where: {
                        id: payload.id
                    }
                });

                if (!user) {
                    return done(null, false);
                }

                return done(null, user);
            } catch (err) {
                return done(err, false);
            }
        }
    )
);


// 1. Serialize User (Saves database user ID to the session)

passport.serializeUser((user, done) => {
    done(null, user.id);
});

// 2. Deserialize User (Retrieves the user from the session)    
passport.deserializeUser(async (id, done) => {
    try {
        const user = await prisma.users.findUnique({
            where: {
                id: id
            }
        });

        if (!user) {
            return done(null, false);
        }

        return done(null, user);
    } catch (err) {
        return done(err, false);
    }
});


passport.use(new GoogleStrategy(
    {
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: process.env.GOOGLE_CALLBACK_URL 
    },
    async (accessToken, refreshToken, profile, done) => {
        try {
            const email = profile.emails?.[0]?.value ?? null;
            const username = `google_${profile.id}`;
            // const avatar = profile.photos?.[0]?.value ?? null;
            const existingUser = email
                ? await prisma.users.findUnique({ where: { email } })
                : null;

            const user = existingUser
                ? await prisma.users.update({
                    where: { id: existingUser.id },
                    data: { email_verified: true }
                })
                : await prisma.users.create({
                    data: {
                        email,
                        username,
                        password_hash: await bcrypt.hash(crypto.randomUUID(), 10),
                        email_verified: true
                    }
                });

            return done(null, user);
        } catch (err) {
            return done(err);
        }
    }
));


export default passport;

