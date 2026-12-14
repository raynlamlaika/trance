import { prisma } from '../lib/prisma.js';
import { deleteUserById } from './user-deletion.service.js';
import bcrypt from 'bcrypt';
import { createHash, randomInt } from 'node:crypto';
import { generateAccessToken, generateRefreshToken } from '../controllers/auth.controller.js';
import nodemailer from 'nodemailer';
import * as crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { httpError } from '../lib/httpError.js';

const INVALID_LOGIN_MESSAGE = 'Invalid email or password';
const DUMMY_PASSWORD_HASH = '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy';

const ADMIN_EDITABLE_FIELDS = ['email', 'phone', 'bio', 'next_surf'];

const PROFILE_USER_SELECT = {
  id: true,
  username: true,
  email: true,
  phone: true,
  bio: true,
  next_surf: true,
  avatar_url: true,
  role: true,
  email_verified: true,
  created_at: true,
};


const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 587,
  secure: false,
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD,
  },
});

async function sendVerificationEmail(email, code) {
  return transporter.sendMail({
    from: {
      name: "My Auth App",
      address: process.env.GMAIL_USER,
    },
    to: email,
    subject: "Your verification code",
    text: `Your verification code is ${code}. It expires in 10 minutes.`,
    html: `
      <h2>Email verification</h2>
      <p>Enter this code to verify your email:</p>
      <h1>${code}</h1>
      <p>This code expires in 10 minutes.</p>
    `,
  });
}

function hashCode(code) {
  return createHash('sha256').update(code).digest('hex');
}


function generateVerificationCode() {
  return randomInt(100000, 1000000).toString().padStart(6, '0');
}

export async function register(data) {
  const existingUser = await prisma.users.findUnique({
    where: {
      email: data.email
    }
  });


  if (existingUser) {
    throw new Error('User already exists');
  }
  const existingUsername = await prisma.users.findUnique({
    where: {
      username: data.username
    }
  });

  if (existingUsername) {
    throw new Error('Username already exists');
  }

  const passwordHash = await bcrypt.hash(data.password, 10);

  const user = await prisma.users.create({
    data: {
      username: data.username,
      email: data.email,
      role: 'user',
      password_hash: passwordHash
    },
    select: PROFILE_USER_SELECT,
  });

  const refreshToken = generateRefreshToken({
    email: user.email,
    id: user.id,
    username: user.username,
    role: user.role
  });

  const accessToken = generateAccessToken({
    email: user.email,
    id: user.id,
    username: user.username,
    role: user.role
  });

  try {
    const verificationCode = generateVerificationCode();
    const codeHash = hashCode(verificationCode);

    await prisma.email_verification_codes.create({
      data: {
        user_id: user.id,
        code_hash: codeHash,
        expires_at: new Date(Date.now() + 10 * 60 * 1000), // 10 minutes
      }
    });

    await sendVerificationEmail(user.email, verificationCode);
    console.log('Verification email sent successfully');
  } catch (error) {
    console.error('Error sending verification email:', error);
  }

  await prisma.user_sessions.create({
    data: {
      user_id: user.id,
      session_token: refreshToken,
      expires_at: new Date(Date.now() + 604800000)
    }
  });

  return { user, accessToken, refreshToken };
}


export async function changeUserRole(userId, newRole) {
  if (newRole !== 'contributor')
    throw httpError(400, 'Only the contributor role can be granted here');  
  
  const user = await prisma.users.findUnique({
        where: { id: userId }});
  if (!user) {
      throw new Error('User not found');}

  if (user.role === 'contributor')
    return user;
  if (user.role !== 'user')
    throw httpError(409, 'Only a user can become a contributor');

    const updatedUser = await prisma.users.update({
        where: { id: userId },
        data: { role: newRole }
    });
    
    return updatedUser;
}

  export async function setUserFrozen(userId, frozen) {
    const user = await prisma.users.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw Object.assign(new Error('User not found'), { status: 404 });
    }

    if (user.role === 'admin') {
      throw Object.assign(new Error('Admin accounts cannot be frozen'), { status: 409 });
    }

    if (user.status === 'deleted') {
      throw Object.assign(new Error('Deleted accounts cannot be frozen'), { status: 409 });
    }

    if (typeof frozen !== 'boolean') {
      throw Object.assign(new Error('frozen must be a boolean'), { status: 400 });
    }

    const poolServiceUrl = process.env.POOL_SVC_URL?.replace(/\/+$/, "");
    if (!poolServiceUrl) {
      throw Object.assign(new Error("POOL_SVC_URL is not configured"), { status: 503 });
    }

    const action = frozen ? "freeze" : "unfreeze";
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    let response;

    try {
      response = await fetch(
        `${poolServiceUrl}/internal/v1/wallets/${userId}/${action}`,
        {
          method: "POST",
          signal: controller.signal,
        }
      );
    } catch {
      throw Object.assign(new Error("Pool service is unavailable"), { status: 503 });
    } finally {
      clearTimeout(timeout);
    }

    if (!response.ok) {
      throw Object.assign(
        new Error(`Pool service failed to ${action} wallet (HTTP ${response.status})`),
        { status: response.status >= 500 ? 502 : response.status }
      );
    }

    return prisma.$transaction(async (tx) => {
      if (frozen) {
        await tx.user_sessions.deleteMany({
          where: { user_id: userId },
        });
      }

      return tx.users.update({
        where: { id: userId },
        data: { status: frozen ? 'frozen' : 'active' },
      });
    });
  }

export async function login(data) {
    const user = await prisma.users.findUnique({
        where: {
            email: data.email
        }
    });

    const isPasswordValid = await bcrypt.compare(
        data.password,
        user?.password_hash || DUMMY_PASSWORD_HASH
    );

    if (!user || user.status !== 'active' || !isPasswordValid) {
        throw httpError(401, INVALID_LOGIN_MESSAGE);
    }

    const tokenUser = {
        email: user.email,
        id: user.id,
        username: user.username,
        role: user.role
    };
    const accessToken = generateAccessToken(tokenUser);
    const refreshToken = generateRefreshToken(tokenUser);

    const updatedUser = await prisma.users.update({
        where: {
            id: user.id
        },
        data: {
            user_sessions: {
                create: {
                    session_token: refreshToken,
                    expires_at: new Date(Date.now() + 604800000)
                }
            }
            },
            select: PROFILE_USER_SELECT,
    });
    return { user: updatedUser, accessToken, refreshToken };
}

// export async function logout(refreshToken) {
//     if (!refreshToken) {
//         throw new Error('Refresh token not found');
//     }
//     await prisma.user_sessions.delete({
//         where: {
//             session_token: refreshToken
//         }
//     });
// }

export async function logout(refreshToken) {
    if (refreshToken) {
        await prisma.user_sessions.deleteMany({ where: { session_token: refreshToken } });
    }
}

export async function createSession(userId, refreshToken) {
    return prisma.user_sessions.create({
        data: {
            user_id: userId,
            session_token: refreshToken,
            expires_at: new Date(Date.now() + 604800000)
        }
    });
}


export async function refresh(req) {
    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken) {
        throw new Error('Refresh token not found');
    }

    let decoded;
    try {
        decoded = jwt.verify(refreshToken, process.env.JWT_SECRET);
    } catch {
        throw new Error('Invalid refresh token');
    }

    if (decoded.tokenType !== 'refresh') {
        throw new Error('Invalid refresh token type');
    }

    const session = await prisma.user_sessions.findUnique({
        where: {
            session_token: refreshToken
        },
        include: {
            users: true
        }
    });

    if (!session) {
        throw new Error('Invalid refresh token');
    }

    if (session.expires_at < new Date()) {
        throw new Error('Refresh token expired');
    }

    if (session.user_id !== decoded.id) {
        throw new Error('Invalid refresh token');
    }

    return session.users;
}


export async function logoutAll(user, refreshToken) {
    if (!refreshToken) {
        throw new Error('Refresh token not found');
    }
    await prisma.user_sessions.deleteMany({
        where: {
            user_id: user.id
        }
    });
}

export async function getMe(user) {
    const me = await prisma.users.findUnique({
        where: {
            id: user.id
    },
    select: PROFILE_USER_SELECT,
    });

    if (!me) {
        throw new Error('User not found');
    }

    return me;
}

// const result = await authService.addcontributorrequest(req.user, req.params.id);
export async function addcontributorrequest(user, targetUserId) {
  const userId = Number(targetUserId);
  if (!Number.isSafeInteger(userId) || userId < 1) {
    throw Object.assign(new Error('Invalid user ID'), { statusCode: 400 });
  }
  if (Number(user.id) !== userId) {
    throw Object.assign(new Error('You can only request contributor access for your own account'), {
      statusCode: 403,
    });
  }

  const poolServiceUrl = process.env.POOL_SVC_URL?.replace(/\/+$/, '');
  if (!poolServiceUrl) {
    throw Object.assign(new Error('Pool service is not configured'), { statusCode: 503 });
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  let poolResponse;
  try {
    poolResponse = await fetch(`${poolServiceUrl}/internal/v1/contributor/${userId}/request`, {
      method: 'GET',
      signal: controller.signal,
    });
  } catch {
    throw Object.assign(new Error('Pool service is unavailable'), { statusCode: 503 });
  } finally {
    clearTimeout(timeout);
  }

  if (!poolResponse.ok) {
    throw Object.assign(
      new Error(`Pool service could not verify contributions (HTTP ${poolResponse.status})`),
      { statusCode: 502 },
    );
  }

  const poolResult = await poolResponse.json().catch(() => ({}));
  if (poolResult.is_contributor !== true) {
    throw Object.assign(
      new Error('Pool service did not confirm contributor eligibility'),
      { statusCode: 403 },
    );
  }

  const currentUser = await prisma.users.findUnique({
    where: { id: userId },
    select: { role: true },
  });
  if (!currentUser) {
    throw Object.assign(new Error('User not found'), { statusCode: 404 });
  }
  if (currentUser.role === 'contributor') {
    return prisma.users.findUnique({
      where: { id: userId },
      select: PROFILE_USER_SELECT,
    });
  }
  if (currentUser.role !== 'user') {
    throw Object.assign(new Error('Only regular users can request contributor access'), {
      statusCode: 403,
    });
  }

  return prisma.users.update({
    where: { id: userId },
    data: { role: 'contributor' },
    select: PROFILE_USER_SELECT,
  });
}

export async function updateMe(user, data)
{
    const currentUser = await prisma.users.findUnique({
        where: { id: user.id },
        select: { email: true },
    });
    if (!currentUser) {
        throw new Error('User not found');
    }

    const emailChanged = typeof data.email === 'string' &&
        data.email.toLowerCase() !== (currentUser.email ?? '').toLowerCase();
    const updatedUser = await prisma.users.update({
        where: {
            id: user.id
        },
        data: {
            ...(emailChanged && { email: data.email }),
            ...(emailChanged && { email_verified: false }),
            phone: data.phone,
            bio: data.bio,
            next_surf: data.next_surf
        },
        select: PROFILE_USER_SELECT,
    });

    if (!updatedUser) {
        throw new Error('User not found Prisma update the user informations');
    }

    return updatedUser;
}

export async function deleteMe(user) {
  const result = await deleteUserById(user.id, {
    actorId: user.id,
    selfDelete: true,
    });

  if (!result.user) {
        throw new Error('User not found');
    }

  return result.user;
}

export async function sendVerificationCode(email) {
  if (!email) throw new Error('Email is required');

  const user = await prisma.users.findUnique({
    where: { email }
  });

  if (!user) throw new Error('User not found');

  const code = generateVerificationCode();
  const codeHash = hashCode(code);

  await prisma.email_verification_codes.deleteMany({
    where: { user_id: user.id }
  });

  await prisma.email_verification_codes.create({
    data: {
      user_id: user.id,
      code_hash: codeHash,
      expires_at: new Date(Date.now() + 10 * 60 * 1000)
    }
  });

  await sendVerificationEmail(email, code);

  return { message: 'Verification code sent' };
}

export async function verifyEmail(email, code) {
  if (!email || !code) {
    throw new Error('Email and code are required');
  }

  const user = await prisma.users.findUnique({
    where: { email }
  });

  if (!user) {
    throw new Error('User not found');
  }

  const verification = await prisma.email_verification_codes.findFirst({
    where: {
      user_id: user.id,
      used: false,
    },
    orderBy: {
      created_at: 'desc',
    },
  });

  if (!verification) {
    throw new Error('No verification code found');
  }

  if (verification.expires_at < new Date()) {
    throw new Error('Verification code expired');
  }

  const enteredHash = hashCode(code);

  if (verification.code_hash !== enteredHash) {
    const attempts = verification.attempts + 1;
    await prisma.email_verification_codes.update({
      where: { id: verification.id },
      data: {
        attempts,
        ...(attempts >= 5 ? { used: true } : {}),
      },
    });

    const error = new Error(
      attempts >= 5
        ? 'Too many incorrect attempts. You are being redirected to the dashboard.'
        : `Invalid verification code. ${5 - attempts} attempt${5 - attempts === 1 ? '' : 's'} remaining.`
    );
    error.attemptsRemaining = Math.max(0, 5 - attempts);
    throw error;
  }

  await prisma.users.update({
    where: { id: user.id },
    data: { email_verified: true },
  });

  await prisma.email_verification_codes.update({
    where: { id: verification.id },
    data: { used: true },
  });

  return { message: 'Email verified successfully' };
}

export async function changePassword(userId, oldPassword, newPassword, confirmNewPassword) {
  try {
    if (typeof oldPassword !== 'string' || !oldPassword ||
        typeof newPassword !== 'string' || !newPassword ||
        typeof confirmNewPassword !== 'string' || !confirmNewPassword) {
      throw new Error('Current password, new password, and confirmation are required');
    }
    if (newPassword.length < 8) {
      throw new Error('New password must be at least 8 characters long');
    }
    if (newPassword !== confirmNewPassword) {
      throw new Error('New passwords do not match');
    }

    const user = await prisma.users.findUnique({ where: { id: userId } });
    if (!user) {
      throw new Error('User not found');
    }
    if (!user.password_hash) {
      throw new Error('This account does not have a password set');
    }
   

    const isMatch = await bcrypt.compare(oldPassword, user.password_hash);
    if (!isMatch) {
      throw new Error('Current password is incorrect');
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);
    await prisma.users.update({
      where: { id: user.id },
      data: { password_hash: passwordHash },
      select: PROFILE_USER_SELECT,
    });

    await prisma.user_sessions.deleteMany({
      where: { user_id: user.id },
    });
    return await prisma.users.update({
      where: { id: user.id },
      data: { password_hash: passwordHash },
      select: PROFILE_USER_SELECT,
    });
  } catch (error) {
    throw new Error('Error changing password: ' + error.message);
  }
}

export async function functionimplemetation(req, res) {
    try {
        const { id } = req.body;

        const user = await prisma.users.findUnique({
            where: { id },
            select: {
                username: true,
                email: true,
                email_verified: true
            }
        });

        if (!user) {
            return res.status(404).json({
                error: 'User not found'
            });
        }

        const result = {
            id,
            name: user.username,
            email: user.email
        };

        return res.status(200).json(result);

    } catch (error) {
        console.error('Error in functionImplementation:', error);

        return res.status(500).json({
            error: 'Internal server error'
        });
    }
}


// user advanced permessions;
export async function adminUpdateUser(actorId, userId, data) {
    if (actorId === userId) throw httpError(400, 'Edit your own account from the Profile page');
    const user = await prisma.users.findUnique({ where: { id: userId } });
    if (!user) throw httpError(404, 'User not found');
    if (user.status === 'deleted') throw httpError(409, 'Deleted accounts cannot be edited');

    const changes = {};
    for (const field of ADMIN_EDITABLE_FIELDS) {
        if (data[field] !== undefined) changes[field] = data[field];
    }
    if (Object.keys(changes).length === 0) throw httpError(400, 'Nothing to update');

    return prisma.users.update({ where: { id: userId }, data: changes, select: PROFILE_USER_SELECT });
}

export async function adminChangeUserRole(actorId, userId, role) {
    if (actorId === userId) throw httpError(409, 'You cannot change your own role');
    const user = await prisma.users.findUnique({ where: { id: userId } });
    if (!user) throw httpError(404, 'User not found');
    if (user.status === 'deleted') throw httpError(409, 'Deleted accounts cannot be changed');
    if (role === 'admin' && user.role === 'admin') throw httpError(409, 'User is already an admin');
    if (role === 'admin' && user.status === 'frozen') throw httpError(409, 'Unfreeze the account before making it an admin');
    if (role === 'user' && user.role !== 'admin') throw httpError(409, 'Only an admin can be demoted');

    return prisma.users.update({ where: { id: userId }, data: { role }, select: PROFILE_USER_SELECT });
}

