export function validateBody(validator) {
  if (typeof validator !== 'function') {
    throw new TypeError('validateBody expects a validator function.');
  }

  return (request, _response, next) => {
    const errors = validator(request.body);
    if (!Array.isArray(errors)) {
      return next(new TypeError('A request validator must return an array of errors.'));
    }
    if (errors.length > 0) {
      const error = new Error('Request validation failed.');
      error.status = 400;
      error.details = errors;
      return next(error);
    }
    return next();
  };
}

export function requireFields(fields) {
  return (body = {}) => {
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return ['Request body must be a JSON object.'];
    }

    return fields
      .filter((field) => body[field] === undefined || body[field] === null || body[field] === '')
      .map((field) => `${field} is required.`);
  };
}

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function authBodyErrors(body, requiredFields) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return ['Request body must be a JSON object.'];
  }

  const errors = [];
  const allowedFields = new Set(requiredFields);
  for (const field of Object.keys(body)) {
    if (!allowedFields.has(field)) errors.push(`Unexpected field: ${field}.`);
  }
  for (const field of requiredFields) {
    if (typeof body[field] !== 'string' || body[field].trim() === '') {
      errors.push(`${field} is required and must be a non-empty string.`);
    }
  }

  if (typeof body.email === 'string' && body.email.trim() && !emailPattern.test(body.email.trim())) {
    errors.push('Enter a valid email address.');
  }
  if (requiredFields.includes('name') && typeof body.name === 'string') {
    const name = body.name.trim();
    if (name.length > 100) errors.push('Name cannot exceed 100 characters.');
  }
  if (typeof body.password === 'string') {
    const passwordLength = Buffer.byteLength(body.password, 'utf8');
    if (requiredFields.includes('password') && passwordLength < 8) {
      errors.push('Password must be at least 8 bytes long.');
    }
    if (passwordLength > 72) errors.push('Password cannot exceed 72 UTF-8 bytes.');
    if (requiredFields.includes('name') && passwordLength >= 8 && passwordLength <= 72) {
      const strength = [body.password.length >= 8, /[a-z]/.test(body.password) && /[A-Z]/.test(body.password), /\d/.test(body.password), /[^A-Za-z0-9]/.test(body.password)].filter(Boolean).length;
      if (strength < 3) errors.push('Password must meet at least 3 of the 4 strength checks.');
    }
  }

  return errors;
}

export const validateRegistration = (body) => authBodyErrors(body, ['name', 'email', 'password']);
export const validateLogin = (body) => authBodyErrors(body, ['email', 'password']);

const taskStatuses = new Set(['pending', 'in-progress', 'completed']);
const taskPriorities = new Set(['low', 'medium', 'high']);
const taskFields = new Set(['title', 'description', 'status', 'priority', 'dueDate']);

function taskBodyErrors(body, { requireTitle = false, requireStatus = false, allowedFields = taskFields } = {}) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return ['Request body must be a JSON object.'];
  }
  const errors = [];
  for (const field of Object.keys(body)) {
    if (!allowedFields.has(field)) errors.push(`Unexpected field: ${field}.`);
  }

  if (requireTitle && (typeof body.title !== 'string' || !body.title.trim())) {
    errors.push('title is required and must be a non-empty string.');
  }
  if (typeof body.title === 'string' && body.title.trim().length > 200) {
    errors.push('Title cannot exceed 200 characters.');
  }
  if (body.description !== undefined && (typeof body.description !== 'string' || body.description.length > 5000)) {
    errors.push('Description must be a string of 5000 characters or fewer.');
  }
  if (body.status !== undefined && !taskStatuses.has(body.status)) {
    errors.push('Status must be pending, in-progress, or completed.');
  }
  if (requireStatus && body.status === undefined) {
    errors.push('status is required.');
  }
  if (body.priority !== undefined && !taskPriorities.has(body.priority)) {
    errors.push('Priority must be low, medium, or high.');
  }
  if (body.dueDate !== undefined && body.dueDate !== null && body.dueDate !== '') {
    if (typeof body.dueDate !== 'string' || Number.isNaN(Date.parse(body.dueDate))) {
      errors.push('Due date must be a valid date.');
    }
  }
  return errors;
}

export const validateTaskCreate = (body) => taskBodyErrors(body, { requireTitle: true });
export const validateTaskUpdate = (body) => taskBodyErrors(body, { requireTitle: true });
export const validateTaskStatus = (body) => taskBodyErrors(body, {
  requireStatus: true,
  allowedFields: new Set(['status']),
});
export const validateTaskDraft = (body) => taskBodyErrors(body, { allowedFields: taskFields });
