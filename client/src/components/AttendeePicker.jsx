import Field from './Field.jsx';

const MAX_PEOPLE = 500;

function stepCount(count, change) {
  const next = Math.floor(Number(count) || 0) + change;
  return String(Math.min(MAX_PEOPLE, Math.max(0, next)));
}

// onChange(row, name, value) changes one value of one role.
export default function AttendeePicker({ attendees, errors, onChange }) {
  const groupError = errors.attendees;

  return (
    // tabIndex and data-invalid let the page move here after a failed request.
    <fieldset
      tabIndex={-1}
      data-invalid={groupError ? true : undefined}
      aria-describedby={groupError ? 'attendees-error' : undefined}
    >
      <legend>Who is in the meeting?</legend>

      {attendees.map(({ role, count, hourlyRate }, row) => {
        const path = `attendees.${row}`;
        const roleForScreenReaders = <span className="visually-hidden"> ({role})</span>;

        return (
          <div className="attendee" key={role}>
            <h3>{role}</h3>

            <Field
              id={`${path}.count`}
              label={<>People{roleForScreenReaders}</>}
              error={errors[`${path}.count`]}
            >
              {(inputProps) => (
                <div className="stepper">
                  <button
                    type="button"
                    className="button"
                    aria-label={`Remove one ${role}`}
                    onClick={() => onChange(row, 'count', stepCount(count, -1))}
                  >
                    −
                  </button>
                  <input
                    {...inputProps}
                    type="number"
                    min="0"
                    max={MAX_PEOPLE}
                    value={count}
                    onChange={(event) => onChange(row, 'count', event.target.value)}
                  />
                  <button
                    type="button"
                    className="button"
                    aria-label={`Add one ${role}`}
                    onClick={() => onChange(row, 'count', stepCount(count, 1))}
                  >
                    +
                  </button>
                </div>
              )}
            </Field>

            <Field
              id={`${path}.hourlyRate`}
              label={<>Rate per hour (₹){roleForScreenReaders}</>}
              error={errors[`${path}.hourlyRate`]}
            >
              {(inputProps) => (
                <input
                  {...inputProps}
                  type="number"
                  min="0"
                  step="any"
                  value={hourlyRate}
                  onChange={(event) => onChange(row, 'hourlyRate', event.target.value)}
                />
              )}
            </Field>
          </div>
        );
      })}

      {groupError && (
        <p id="attendees-error" className="field-error">
          {groupError}
        </p>
      )}
    </fieldset>
  );
}
