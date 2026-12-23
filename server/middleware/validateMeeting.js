const { ROLES, PURPOSES, LIMITS } = require('../models/Meeting');
const { httpError } = require('./errorHandler');

// Each check adds a message to `fields` when the value is wrong, and returns
// the cleaned value. Only checked fields are passed on in req.validated, so
// anything else the client sends (totalCost, rating, status...) is ignored.

const ISO_WITH_TIMEZONE = /^(\d{4}-\d{2}-\d{2})T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})$/;

function isObject(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isMissing(value) {
  return value === undefined || value === null;
}

function trimmed(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function isInRange(value, { min, max }) {
  return Number.isFinite(value) && value >= min && value <= max;
}

// Expects YYYY-MM-DD. JavaScript turns 30 February into 2 March, so compare
// the result with the original text.
function isRealDay(dateText) {
  const day = new Date(dateText);
  return !Number.isNaN(day.getTime()) && day.toISOString().startsWith(dateText);
}

function checkTitle(value, fields) {
  const { min, max } = LIMITS.title;
  const title = trimmed(value);
  if (!isInRange(title.length, LIMITS.title)) {
    fields.title = `Title must be ${min} to ${max} characters`;
  }
  return title;
}

function checkDepartment(value, fields) {
  const department = trimmed(value);
  if (!department) fields.department = 'Department is required';
  return department;
}

function checkPurpose(value, fields) {
  if (!PURPOSES.includes(value)) {
    fields.purpose = `Purpose must be one of: ${PURPOSES.join(', ')}`;
  }
  return value;
}

function checkAttendees(value, fields) {
  if (!Array.isArray(value) || value.length === 0) {
    fields.attendees = 'Add at least one attendee';
    return [];
  }

  return value.map((item, index) => {
    const { role, count, hourlyRate } = isObject(item) ? item : {};
    const path = `attendees.${index}`;
    const { min, max } = LIMITS.count;

    if (!ROLES.includes(role)) {
      fields[`${path}.role`] = `Role must be one of: ${ROLES.join(', ')}`;
    }
    if (!Number.isInteger(count) || !isInRange(count, LIMITS.count)) {
      fields[`${path}.count`] = `Count must be a whole number from ${min} to ${max}`;
    }
    const maxRate = LIMITS.hourlyRate.max;
    if (!Number.isFinite(hourlyRate) || hourlyRate <= 0 || hourlyRate > maxRate) {
      fields[`${path}.hourlyRate`] = `Hourly rate must be a number above 0 and at most ${maxRate}`;
    }
    return { role, count, hourlyRate };
  });
}

function checkStartedAt(value, fields) {
  const match = typeof value === 'string' && value.match(ISO_WITH_TIMEZONE);
  const startedAt = new Date(match ? value : NaN);

  if (Number.isNaN(startedAt.getTime()) || !isRealDay(match[1])) {
    fields.startedAt = 'Start time must be a date and time with a timezone, such as 2026-01-31T10:00:00+05:30';
  } else if (startedAt > new Date()) {
    fields.startedAt = 'Start time cannot be in the future';
  }
  return startedAt;
}

function checkDuration(value, fields) {
  const { min, max } = LIMITS.durationMinutes;
  if (!isInRange(value, LIMITS.durationMinutes)) {
    fields.durationMinutes = `Duration must be a number from ${min} to ${max} minutes`;
  }
  return value;
}

function checkDecisions(value, fields) {
  if (isMissing(value)) return [];
  if (!Array.isArray(value)) {
    fields.decisions = 'Decisions must be a list';
    return [];
  }

  return value.map((item, index) => {
    const decision = trimmed(item);
    if (!decision) fields[`decisions.${index}`] = 'Decision must be text and cannot be blank';
    return decision;
  });
}

function checkActionItems(value, fields) {
  if (isMissing(value)) return [];
  if (!Array.isArray(value)) {
    fields.actionItems = 'Action items must be a list';
    return [];
  }

  return value.map((item, index) => {
    const { text, owner } = isObject(item) ? item : {};
    const path = `actionItems.${index}`;

    if (!trimmed(text)) {
      fields[`${path}.text`] = 'Action item must be text and cannot be blank';
    }
    if (!isMissing(owner) && typeof owner !== 'string') {
      fields[`${path}.owner`] = 'Owner must be text';
    }
    return { text: trimmed(text), owner: trimmed(owner) };
  });
}

// Turns a function that checks a request into Express middleware.
function validate(check) {
  return (req, res, next) => {
    const fields = {};
    const values = check(req, fields);

    if (Object.keys(fields).length > 0) {
      const message = 'Some fields are invalid';
      return next(httpError(400, message, { code: 'VALIDATION_ERROR', fields }));
    }
    req.validated = values;
    return next();
  };
}

// The body is undefined when the request has none.
function getBody(req) {
  return isObject(req.body) ? req.body : {};
}

function checkDetails(body, fields) {
  return {
    title: checkTitle(body.title, fields),
    department: checkDepartment(body.department, fields),
    purpose: checkPurpose(body.purpose, fields),
    attendees: checkAttendees(body.attendees, fields),
  };
}

function checkOutcomes(body, fields) {
  return {
    decisions: checkDecisions(body.decisions, fields),
    actionItems: checkActionItems(body.actionItems, fields),
  };
}

const validateCreate = validate((req, fields) => {
  const body = getBody(req);
  const values = {
    ...checkDetails(body, fields),
    startedAt: checkStartedAt(body.startedAt, fields),
    durationMinutes: checkDuration(body.durationMinutes, fields),
    ...checkOutcomes(body, fields),
  };

  // A logged meeting is over, so it cannot end in the future.
  if (!fields.startedAt && !fields.durationMinutes) {
    const minutesSinceStart = (Date.now() - values.startedAt) / 60000;
    if (values.durationMinutes > minutesSinceStart) {
      fields.durationMinutes = 'Duration cannot be longer than the time since the meeting started';
    }
  }
  return values;
});

const validateLive = validate((req, fields) => checkDetails(getBody(req), fields));

const validateEnd = validate((req, fields) => {
  const body = getBody(req);
  return {
    ...checkOutcomes(body, fields),
    // Optional: only needed when a live meeting ran past the maximum.
    durationMinutes: isMissing(body.durationMinutes)
      ? undefined
      : checkDuration(body.durationMinutes, fields),
  };
});

// Optional: an empty result means every department.
function checkDepartmentFilter(value, fields) {
  // ?department=a&department=b arrives as a list.
  if (value !== undefined && typeof value !== 'string') {
    fields.department = 'Department must be a single value';
  }
  return trimmed(value);
}

// Optional: undefined means the current week.
function checkWeekOf(value, fields) {
  if (value === undefined) return undefined;

  const isDateText = typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value);
  if (!isDateText || !isRealDay(value)) {
    fields.weekOf = 'Week must be a real date in the form YYYY-MM-DD';
  }
  return value;
}

const validateList = validate((req, fields) => ({
  department: checkDepartmentFilter(req.query.department, fields),
}));

const validateSummary = validate((req, fields) => ({
  weekOf: checkWeekOf(req.query.weekOf, fields),
  department: checkDepartmentFilter(req.query.department, fields),
}));

// For router.param: runs before any route with :id.
function validateId(req, res, next, id) {
  if (/^[0-9a-f]{24}$/i.test(id)) return next();
  const fields = { id: 'Meeting ID must be 24 hexadecimal characters' };
  return next(httpError(400, 'Meeting ID is invalid', { code: 'VALIDATION_ERROR', fields }));
}

module.exports = {
  validateCreate,
  validateLive,
  validateEnd,
  validateList,
  validateSummary,
  validateId,
};
