import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { motion } from 'framer-motion';
import { Gauge, History, Video } from 'lucide-react';
import { createMeeting, startMeeting } from '../api.js';
import AttendeePicker from '../components/AttendeePicker.jsx';
import Field from '../components/Field.jsx';
import MeetingResult from '../components/MeetingResult.jsx';
import OutcomeFields from '../components/OutcomeFields.jsx';
import { popCoin } from '../coinEvents.js';
import { getCostLevel } from '../costMood.js';
import { useCurrency } from '../CurrencyContext.jsx';
import {
  clearErrors,
  createForm,
  DEPARTMENTS,
  estimateCost,
  PURPOSES,
  toFormErrors,
  toRequestBody,
} from '../meetingForm.js';

const MODES = [
  {
    value: 'live',
    label: 'Start live',
    hint: 'The meeting is starting now.',
    Icon: Video,
  },
  {
    value: 'past',
    label: 'Log past meeting',
    hint: 'The meeting is already over.',
    Icon: History,
  },
];

function ModeChoice({ mode, onChange }) {
  return (
    <fieldset className="mode-choice">
      <legend>What would you like to do?</legend>
      {MODES.map(({ value, label, hint, Icon }) => (
        <label key={value} className="mode-option">
          <input
            type="radio"
            name="mode"
            value={value}
            checked={mode === value}
            onChange={() => onChange(value)}
          />
          <span className="mode-icon" aria-hidden="true">
            <Icon size={19} />
          </span>
          <span>
            <strong>{label}</strong>
            <span className="hint">{hint}</span>
          </span>
        </label>
      ))}
    </fieldset>
  );
}

function Estimate({ form, mode }) {
  const { format } = useCurrency();
  const { perHour, perMinute, total } = estimateCost(form);
  const showTotal = mode === 'past' && total !== null;
  const level = getCostLevel(showTotal ? total : perHour);

  return (
    <aside className={`card estimate estimate-${level}`} aria-label="Cost estimate">
      <h2>
        <span className="card-icon" aria-hidden="true">
          <Gauge size={18} />
        </span>
        Estimate
      </h2>
      <p className="big-number">
        {showTotal ? format(total) : `${format(perHour)} per hour`}
      </p>
      {mode === 'live' && <p>{format(perMinute)} per minute</p>}
      {mode === 'past' && !showTotal && <p>Add a duration to see the total.</p>}
      <p className="hint">Only a guide. The final cost is worked out when the meeting is saved.</p>
    </aside>
  );
}

export default function NewMeetingPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState(null);
  const [form, setForm] = useState(createForm);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [failures, setFailures] = useState(0);
  const [loggedMeeting, setLoggedMeeting] = useState(null);
  const headingElement = useRef(null);
  const formElement = useRef(null);
  const messageElement = useRef(null);
  const wasShowingResult = useRef(false);
  const { key: visit } = useLocation();

  // Clicking "New meeting" in the header stays on this page, so close the
  // result here. A form that is being filled in is left alone.
  useEffect(() => {
    if (loggedMeeting) startAgain();
  }, [visit]);

  // When the result closes, move the keyboard and screen reader to the form.
  useEffect(() => {
    if (!loggedMeeting && wasShowingResult.current) headingElement.current.focus();
    wasShowingResult.current = Boolean(loggedMeeting);
  }, [loggedMeeting]);

  // After a failed request, go to the first wrong field, or to the message.
  useEffect(() => {
    if (failures === 0) return;
    const firstWrong = formElement.current.querySelector('[aria-invalid="true"], [data-invalid]');
    (firstWrong ?? messageElement.current).focus();
  }, [failures]);

  // Changes the form and removes the errors that no longer apply.
  function update(changes, isResolved) {
    setMessage('');
    setForm((current) => ({ ...current, ...changes }));
    setErrors((current) => clearErrors(current, isResolved));
  }

  function updateField(event) {
    const { name, value } = event.target;
    // The server compares the duration with the start time, so a new start time
    // can make an old duration error wrong.
    const resolved = name === 'startedAt' ? ['startedAt', 'durationMinutes'] : [name];
    update({ [name]: value }, (key) => resolved.includes(key));
  }

  function updateAttendee(row, name, value) {
    const attendees = form.attendees.with(row, { ...form.attendees[row], [name]: value });
    update({ attendees }, (key) => key === 'attendees' || key === `attendees.${row}.${name}`);
  }

  function updateOutcomes(changes, path) {
    update(changes, (key) => key === path || key.startsWith(`${path}.`));
  }

  function changeMode(newMode) {
    setMode(newMode);
    setErrors({});
    setMessage('');
  }

  function startAgain() {
    setForm(createForm());
    setLoggedMeeting(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setIsSending(true);
    setErrors({});
    setMessage('');

    try {
      const body = toRequestBody(form, mode);
      if (mode === 'live') {
        const meeting = await startMeeting(body);
        popCoin('start');
        navigate(`/live/${meeting._id}`);
      } else {
        const meeting = await createMeeting(body);
        popCoin('save');
        setLoggedMeeting(meeting);
      }
    } catch (error) {
      setErrors(toFormErrors(error.fields ?? {}, form));
      setMessage(error.message);
      setFailures((count) => count + 1);
    } finally {
      setIsSending(false);
    }
  }

  if (loggedMeeting) {
    return <MeetingResult meeting={loggedMeeting} onNext={startAgain} />;
  }

  const submitLabel = mode === 'live' ? 'Start meeting' : 'Log meeting';

  return (
    <>
      <title>New meeting · MeetCost</title>
      <h1 ref={headingElement} tabIndex={-1}>
        New meeting
      </h1>
      {/* The server checks the fields, so turn off the browser's own messages. */}
      <form ref={formElement} onSubmit={handleSubmit} noValidate>
        {/* Nothing can change while sending, so errors always match the form. */}
        <fieldset className="plain" disabled={isSending}>
          <ModeChoice mode={mode} onChange={changeMode} />

          {mode && (
            <motion.div
              className="form-layout"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
            >
              <div className="card form-fields">
                <Field id="title" label="Title" error={errors.title}>
                  {(inputProps) => (
                    <input
                      {...inputProps}
                      type="text"
                      name="title"
                      value={form.title}
                      onChange={updateField}
                    />
                  )}
                </Field>

                <Field id="department" label="Department" error={errors.department}>
                  {(inputProps) => (
                    <select
                      {...inputProps}
                      name="department"
                      value={form.department}
                      onChange={updateField}
                    >
                      <option value="">Choose a department</option>
                      {DEPARTMENTS.map((department) => (
                        <option key={department}>{department}</option>
                      ))}
                    </select>
                  )}
                </Field>

                <Field id="purpose" label="Purpose" error={errors.purpose}>
                  {(inputProps) => (
                    <select
                      {...inputProps}
                      name="purpose"
                      value={form.purpose}
                      onChange={updateField}
                    >
                      <option value="">Choose a purpose</option>
                      {PURPOSES.map(({ value, label }) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                    </select>
                  )}
                </Field>

                <AttendeePicker
                  attendees={form.attendees}
                  errors={errors}
                  onChange={updateAttendee}
                />

                {mode === 'past' && (
                  <>
                    <Field
                      id="startedAt"
                      label="Start time"
                      hint="In your local time."
                      error={errors.startedAt}
                    >
                      {(inputProps) => (
                        <input
                          {...inputProps}
                          type="datetime-local"
                          name="startedAt"
                          value={form.startedAt}
                          onChange={updateField}
                        />
                      )}
                    </Field>

                    <Field
                      id="durationMinutes"
                      label="Duration in minutes"
                      error={errors.durationMinutes}
                    >
                      {(inputProps) => (
                        <input
                          {...inputProps}
                          type="number"
                          min="1"
                          max="480"
                          step="any"
                          name="durationMinutes"
                          value={form.durationMinutes}
                          onChange={updateField}
                        />
                      )}
                    </Field>

                    <OutcomeFields
                      decisions={form.decisions}
                      actionItems={form.actionItems}
                      errors={errors}
                      onChange={updateOutcomes}
                    />
                  </>
                )}

                {message && (
                  <p ref={messageElement} className="form-error" role="alert" tabIndex={-1}>
                    {message}
                  </p>
                )}
                <button type="submit" className="button button-primary">
                  {isSending ? 'Saving…' : submitLabel}
                </button>
              </div>

              <Estimate form={form} mode={mode} />
            </motion.div>
          )}
        </fieldset>
      </form>
    </>
  );
}
