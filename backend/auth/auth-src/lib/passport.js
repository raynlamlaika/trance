import passport from "passport";
import { Strategy as JwtStrategy, ExtractJwt } from "passport-jwt";
import { Strategy as GitHubStrategy } from "passport-github2";
import { prisma } from "./prisma.js";
import bcrypt from "bcrypt";
import crypto from "node:crypto";
import dotenv from "dotenv";
import { fileURLToPath } from "node:url";

dotenv.config({ path: fileURLToPath(new URL('../../.env', import.meta.url)) });
const JWT_SECRET = process.env.JWT_SECRET;

passport.use(
    new JwtStrategy(
        {
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            secretOrKey: JWT_SECRET
        },
        async (payload, done) => {
            try {
                if (payload.tokenType !== "access") {
                    return done(null, false);
                }

                const user = await prisma.users.findUnique({
                    where: {
                        id: payload.id
                    }
                });

                if (!user || user.status !== "active") {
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


export const githubOAuthEnabled = [
    process.env.GITHUB_CLIENT_ID,
    process.env.GITHUB_CLIENT_SECRET,
    process.env.GITHUB_CALLBACK_URL,
].every(value => value?.trim() && !value.trim().startsWith("replace_with_"));

if (githubOAuthEnabled) {
    passport.use('github', new GitHubStrategy(
        {
            clientID: process.env.GITHUB_CLIENT_ID,
            clientSecret: process.env.GITHUB_CLIENT_SECRET,
            callbackURL: process.env.GITHUB_CALLBACK_URL,
            scope: ['user:email'],
            state: true,
        },
        async (accessToken, refreshToken, profile, done) => {
            try {
                const githubId = String(profile.id);
                const linkedUser = await prisma.users.findUnique({
                    where: { github_id: githubId },
                });

                if (linkedUser) {
                    if (linkedUser.status !== 'active') {
                        return done(null, false, {
                            message: `GitHub identity belongs to a local account with status "${linkedUser.status}"`,
                        });
                    }
                    return done(null, linkedUser);
                }

                const emailResponse = await fetch('https://api.github.com/user/emails', {
                    headers: {
                        Accept: 'application/vnd.github+json',
                        Authorization: `Bearer ${accessToken}`,
                        'X-GitHub-Api-Version': '2022-11-28',
                        'User-Agent': 'MicroLend',
                    },
                });
                const emails = emailResponse.ok ? await emailResponse.json() : [];
                const primaryEmail = Array.isArray(emails)
                    ? emails.find((item) => item.primary && item.verified)?.email ?? null
                    : null;

                const emailOwner = primaryEmail
                    ? await prisma.users.findUnique({ where: { email: primaryEmail } })
                    : null;
                const email = emailOwner ? null : primaryEmail;

                const rawUsername = profile.username || `github_${githubId}`;
                const cleanedUsername = rawUsername
                    .replace(/[^a-zA-Z0-9_-]/g, '_')
                    .slice(0, 20);
                const usernameBase = cleanedUsername.length >= 3
                    ? cleanedUsername
                    : `gh_${githubId}`.slice(0, 20);
                const existingUsername = await prisma.users.findUnique({
                    where: { username: usernameBase },
                });
                const username = existingUsername
                    ? `${usernameBase.slice(0, 11)}_${githubId.slice(-8)}`
                    : usernameBase;

                const user = await prisma.users.create({
                    data: {
                        github_id: githubId,
                        username,
                        email,
                        email_verified: Boolean(email),
                        password_hash: await bcrypt.hash(crypto.randomUUID(), 10),
                        avatar_url: profile.photos?.[0]?.value ?? null,
                        role: 'user',
                    },
                });

                return done(null, user);
            } catch (error) {
                return done(error);
            }
        }
    ));
}


export default passport;

