import { getAuthenticatedUser, loginUser, registerUser, toSafeUser } from '../services/authService.js';

export async function register(request, response, next) {
  try {
    const result = await registerUser(request.body);
    response.status(201).json(result);
  } catch (error) {
    next(error);
  }
}

export async function login(request, response, next) {
  try {
    const result = await loginUser(request.body);
    response.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

export async function currentUser(request, response, next) {
  try {
    const user = await getAuthenticatedUser(request.user.id);
    if (!user) {
      const error = new Error('Authentication required.');
      error.status = 401;
      throw error;
    }
    response.status(200).json({ user: toSafeUser(user) });
  } catch (error) {
    next(error);
  }
}
