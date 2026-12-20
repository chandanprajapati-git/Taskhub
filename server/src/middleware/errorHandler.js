export function errorHandler(error, _request, response, _next) {
  let status = error.status || error.statusCode || 500;
  let message = status >= 500 ? 'An unexpected server error occurred.' : error.message;

  if (error.name === 'ValidationError' || error.name === 'CastError') {
    status = 400;
    message = error.message;
  } else if (error.code === 11000) {
    status = 409;
    message = 'A record with that unique value already exists.';
  } else if (error.type === 'entity.parse.failed') {
    status = 400;
    message = 'Request body must contain valid JSON.';
  }

  if (status >= 500) {
    console.error(`Request failed with an internal server error (${error.name || 'Error'}).`);
  }

  const payload = { error: message };
  if (Array.isArray(error.details)) payload.details = error.details;
  response.status(status).json(payload);
}
