const DEFAULT_CODES = {
  400: 'BAD_REQUEST',
  404: 'NOT_FOUND',
  409: 'CONFLICT',
};

// Builds an error that errorHandler turns into the spec's JSON format.
function httpError(status, message, { code, fields } = {}) {
  return Object.assign(new Error(message), { status, code, fields });
}

// Runs when no route matched the request.
function notFound(req, res, next) {
  next(httpError(404, `Cannot ${req.method} ${req.path}`));
}

// The spec allows only 400, 404, 409 and 500.
function toSpecStatus(status) {
  if (DEFAULT_CODES[status]) return status;
  if (status >= 400 && status < 500) return 400;
  return 500;
}

// Express recognises an error handler by its four parameters, so keep `next`.
function errorHandler(err, req, res, next) {
  // Too late to send JSON; let Express close the connection.
  if (res.headersSent) return next(err);

  const status = toSpecStatus(err?.status);

  if (status === 500) {
    // Log the details here; the client only gets a generic message.
    console.error(err);
    return res.status(500).json({
      error: { code: 'INTERNAL_ERROR', message: 'Something went wrong', fields: {} },
    });
  }

  return res.status(status).json({
    error: {
      code: err.code || DEFAULT_CODES[status],
      message: err.message,
      fields: err.fields || {},
    },
  });
}

module.exports = { httpError, notFound, errorHandler };
