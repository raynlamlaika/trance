import jwt from 'jsonwebtoken';
import prisma from "../lib/prisma.js";

export async function authenticateToken(req, res, next) {
    const data = req.body || {};
    console.log('Requestǘ  thi si th frst middelle ewareeee'  );
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null;


    if (!token) {
        return res.status(401).json({
            message: 'Access token required'
        });
    }

    try {
        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            req.user = {
                id: decoded.id,
                username: decoded.username,
                email: decoded.email,
                role: decoded.role
            };
        } catch (err) {
            const refreshToken = req.cookies.refreshToken;
            const decodedRefresh = jwt.verify(refreshToken, process.env.JWT_SECRET);
            req.user = {
                id: decodedRefresh.id,
                username: decodedRefresh.username,
                email: decodedRefresh.email,
                role: decodedRefresh.role
            };
        }
        return next();
    } catch (error) {
        console.log("this is the token that getto be not accepted", token);
        console.log("this is secret", process.env.JWT_SECRET);
        return res.status(401).json({
            message: 'Invalid or expired token'
        });
    }
}

export function isContributor(req, res, next) {
    console.log('pass to the next meddleware t chekck on role');
    console.log('User role:', req.user?.role);
    if (!req.user) {
        return res.status(401).json({
            message: 'Unauthorized role not contrubutor'
        });
    }
    if (req.user.role !== 'contributor') {
        return res.status(403).json({
            message: 'Forbidden: Contributors only the user role is ' + req.user.role
        });
    }
    console.log('User is a contributor:', req.user);

    return next();
}

export async function validateTrustCircle(req, res, next) {
    const { name, description } = req.body || {};

    if (!name || !description) {
        return res.status(400).json({
            message: 'name and description are required'
        });
    }
    return next();
}



export async function isCircleMember(req, res, next) {
    try {
        const circleId = Number(req.params.id);
        if (!Number.isInteger(circleId)) return res.status(400).json({ error: 'Invalid circle id' });

        const member = await prisma.circleMember.findUnique({
        where: { circleId_userId: { circleId, userId: req.user.id } },
        select: { id: true, circle: { select: { creatorId: true, status: true, name: true } } },
        });

        if (!member) return res.status(404).json({ error: 'Circle not found' });

        req.member = member;        // reuse in the handler, no second query
        req.circle = member.circle;
        next();
    } catch (err) {
        next(err);
    }
}

// export async function isCircleCreator(req, res, next) {
//     if (req.circle.creatorId !== req.user.id) {
//         return res.status(403).json({ error: 'Only the creator can do this' });
//     }
//     next();
// }


export async function getCircleById(req, res, next) {
  try {
    const circleId = Number(req.params.id);

    const circle = await prisma.trustCircle.findUnique({
      where: {
        id: circleId,
      },
    });

    if (!circle) {
      return res.status(404).json({
        error: "Trust circle not found",
      });
    }

    req.circle = circle;

    return next();

  } catch (error) {
    console.error("getCircleById ERROR:", error);

    return res.status(500).json({
      error: "Internal server error",
    });
  }
}

export async function isCircleCreator(req, res, next) {
  try {
    console.log("Checking circle creator...");
    console.log("User:", req.user);
    console.log("Circle:", req.circle);

    if (!req.circle) {
      return res.status(404).json({
        error: "Trust circle not found",
      });
    }

    if (Number(req.circle.creatorId) !== Number(req.user.id)) {
      return res.status(403).json({
        error: "Only the creator can do this",
      });
    }

    console.log("Creator verified successfully");

    return next();

  } catch (error) {
    console.error("isCircleCreator ERROR:", error);

    return res.status(500).json({
      error: "Internal server error",
    });
  }
}



export async function validateJoin(req, res, next) {
    console.log('Validating join request:', req.body);
    return next();
}


export async function joinLimiter(req, res, next) {
    console.log('Validating join request LIMITER:', req.body);
    return next();
}

export async function validateStarting(req, res, next) {
    console.log('Validating starting request:', req.body);
}

export async function validateTrustCircleUpdate(req, res, next) {
    console.log('Validating trust circle update request:', req.body);
    return next();
}