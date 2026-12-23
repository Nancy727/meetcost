// The only file that calls the server.

const UNREACHABLE = 'We could not reach the server. Check that it is running, then try again.';

// `fields` holds the server's message for each wrong field, if there are any.
export class ApiError extends Error {
  constructor(message, fields = {}) {
    super(message);
    this.name = 'ApiError';
    this.fields = fields;
  }
}

async function post(path, body) {
  let response;
  try {
    response = await fetch(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch {
    throw new ApiError(UNREACHABLE);
  }

  // When the server is off, the Vite proxy answers with an error that is not JSON.
  const data = await response.json().catch(() => null);
  if (!data) throw new ApiError(UNREACHABLE);
  if (!response.ok) {
    throw new ApiError(data.error?.message ?? 'Something went wrong', data.error?.fields);
  }
  return data;
}

export function createMeeting(meeting) {
  return post('/api/meetings', meeting);
}

export function startMeeting(meeting) {
  return post('/api/meetings/live', meeting);
}
