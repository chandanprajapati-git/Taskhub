import jwt from 'jsonwebtoken';

const jwtOptions = {
  issuer: 'cognifyz-taskhub',
  audience: 'cognifyz-taskhub-client',
};

export function authenticate(request, _response, next) {
  const authorization = request.get('authorization') || '';
  const match = authorization.match(/^Bearer ([^\s]+)$/i);
  if (!match) {
    const error = new Error('Authentication required.');
    error.status = 401;
    return next(error);
  }

  const secret = process.env.JWT_SECRET;
  if (!secret) {
    const error = new Error('Authentication is not configured.');
    error.status = 500;
    return next(error);
  }

  try {
    const payload = jwt.verify(match[1], secret, jwtOptions);
    if (!payload || typeof payload.sub !== 'string') throw new Error('Invalid token.');
    request.user = { id: payload.sub };
    return next();
  } catch {
    const error = new Error('Invalid or expired token.');
    error.status = 401;
    return next(error);
  }
}
