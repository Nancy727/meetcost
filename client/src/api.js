// The only file that calls the server.

const UNREACHABLE = 'We could not reach the server. Check that it is running, then try again.';

// `fields` holds the server's message for each wrong field, if there are any.
// `status` is the HTTP status, or undefined when the server did not answer.
export class ApiError extends Error {
  constructor(message, { fields = {}, status } = {}) {
    super(message);
    this.name = 'ApiError';
    this.fields = fields;
    this.status = status;
  }
}

async function send(method, path, body) {
  const options = { method };
  if (body !== undefined) {
    options.headers = { 'Content-Type': 'application/json' };
    options.body = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(path, options);
  } catch {
    throw new ApiError(UNREACHABLE);
  }

  // When the server is off, the Vite proxy answers with an error that is not JSON.
  const data = await response.json().catch(() => null);
  if (!data) throw new ApiError(UNREACHABLE);
  if (!response.ok) {
    throw new ApiError(data.error?.message ?? 'Something went wrong', {
      fields: data.error?.fields,
      status: response.status,
    });
  }
  return data;
}

export function createMeeting(meeting) {
  return send('POST', '/api/meetings', meeting);
}

export function startMeeting(meeting) {
  return send('POST', '/api/meetings/live', meeting);
}

export function getMeeting(id) {
  return send('GET', `/api/meetings/${encodeURIComponent(id)}`);
}

export function endMeeting(id, outcomes) {
  return send('PATCH', `/api/meetings/${encodeURIComponent(id)}/end`, outcomes);
}
