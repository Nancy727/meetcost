import { useEffect, useRef, useState } from 'react';
import { endMeeting, getMeeting } from '../api.js';
import { toEndRequest } from '../liveMeeting.js';
import { clearErrors } from '../meetingForm.js';
import Field from './Field.jsx';
import OutcomeFields from './OutcomeFields.jsx';

const EMPTY_DRAFT = { decisions: [], actionItems: [], durationMinutes: '' };

// The End meeting button and the form it opens. The draft is kept here, so
// closing the form or a failed request does not lose it.
// onEnded(meeting, wasAlreadyEnded) gets the server's completed meeting.
export default function EndMeetingForm({ meetingId, isOverLimit, onEnded }) {
  const [isOpen, setIsOpen] = useState(false);
  const [draft, setDraft] = useState(EMPTY_DRAFT);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [failures, setFailures] = useState(0);
  // The server's clock decides, so it can ask for a duration before this page does.
  const [isDurationRequested, setIsDurationRequested] = useState(false);
  const openButton = useRef(null);
  const headingElement = useRef(null);
  const formElement = useRef(null);
  const messageElement = useRef(null);
  const wasOpen = useRef(false);

  // The button and the form replace each other, so move the focus along.
  useEffect(() => {
    if (isOpen) headingElement.current.focus();
    else if (wasOpen.current) openButton.current.focus();
    wasOpen.current = isOpen;
  }, [isOpen]);

  // After a failed request, go to the first wrong field, or to the message.
  useEffect(() => {
    if (failures === 0) return;
    const firstWrong = formElement.current.querySelector('[aria-invalid="true"]');
    (firstWrong ?? messageElement.current).focus();
  }, [failures]);

  // `path` is the part that changed, such as "decisions.0".
  function update(changes, path) {
    setMessage('');
    setDraft((current) => ({ ...current, ...changes }));
    setErrors((current) =>
      clearErrors(current, (key) => key === path || key.startsWith(`${path}.`))
    );
  }

  function showFailure(error) {
    setErrors(error.fields ?? {});
    setMessage(error.message);
    if (error.fields?.durationMinutes) setIsDurationRequested(true);
    setFailures((count) => count + 1);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setIsSending(true);
    setErrors({});
    setMessage('');

    try {
      onEnded(await endMeeting(meetingId, toEndRequest(draft)), false);
    } catch (error) {
      if (error.status !== 409) {
        showFailure(error);
        return;
      }
      // It was ended somewhere else, so show the result that was saved.
      try {
        onEnded(await getMeeting(meetingId), true);
      } catch (loadError) {
        showFailure(loadError);
      }
    } finally {
      setIsSending(false);
    }
  }

  if (!isOpen) {
    return (
      <button
        type="button"
        ref={openButton}
        className="button button-primary"
        onClick={() => setIsOpen(true)}
      >
        End meeting
      </button>
    );
  }

  return (
    // The server checks the fields, so turn off the browser's own messages.
    <form ref={formElement} onSubmit={handleSubmit} noValidate>
      {/* Nothing can change while sending, so errors always match the form. */}
      <fieldset className="plain form-fields" disabled={isSending}>
        <div>
          <h2 ref={headingElement} tabIndex={-1}>
            What came out of it?
          </h2>
          <p className="hint">The timer keeps running until you end the meeting.</p>
        </div>

        {(isOverLimit || isDurationRequested) && (
          <Field
            id="durationMinutes"
            label="Real duration in minutes"
            hint="This meeting has been running for over 480 minutes. How long did it really last?"
            error={errors.durationMinutes}
          >
            {(inputProps) => (
              <input
                {...inputProps}
                type="number"
                min="1"
                max="480"
                step="any"
                value={draft.durationMinutes}
                onChange={(event) =>
                  update({ durationMinutes: event.target.value }, 'durationMinutes')
                }
              />
            )}
          </Field>
        )}

        <OutcomeFields
          decisions={draft.decisions}
          actionItems={draft.actionItems}
          errors={errors}
          onChange={update}
        />

        {message && (
          <p ref={messageElement} className="form-error" role="alert" tabIndex={-1}>
            {message}
          </p>
        )}
        <div className="button-row">
          <button type="submit" className="button button-primary">
            {isSending ? 'Ending…' : 'End meeting'}
          </button>
          <button type="button" className="button" onClick={() => setIsOpen(false)}>
            Keep going
          </button>
        </div>
      </fieldset>
    </form>
  );
}
