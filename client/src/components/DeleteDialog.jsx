import { useEffect, useRef, useState } from 'react';
import { deleteMeeting } from '../api.js';

// Asks before deleting. The browser keeps the keyboard inside a modal dialog,
// closes it with Escape and then returns the focus to the button that opened it.
// onDeleted(message) runs when the meeting is gone, onClose when the dialog closes.
export default function DeleteDialog({ meeting, onDeleted, onClose }) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState(null);
  const dialog = useRef(null);
  const errorElement = useRef(null);

  useEffect(() => {
    if (!dialog.current.open) dialog.current.showModal();
  }, []);

  useEffect(() => {
    if (error) errorElement.current.focus();
  }, [error]);

  function finish(message) {
    dialog.current?.close();
    onDeleted(message);
  }

  function cancel() {
    if (!isDeleting) dialog.current.close();
  }

  async function confirmDelete() {
    if (isDeleting) return;
    setIsDeleting(true);
    setError(null);

    let message = `“${meeting.title}” was deleted.`;
    try {
      await deleteMeeting(meeting._id);
    } catch (failure) {
      if (failure.status !== 404) {
        setError(failure);
        setIsDeleting(false);
        return;
      }
      message = `“${meeting.title}” had already been deleted.`;
    }
    finish(message);
  }

  // While deleting, Escape must not close the dialog, or a failure would not be
  // seen. Chrome lets a second Escape past onCancel, so it needs closedby too.
  return (
    <dialog
      ref={dialog}
      className="card dialog"
      aria-labelledby="delete-heading"
      aria-describedby="delete-text"
      closedby={isDeleting ? 'none' : 'closerequest'}
      onCancel={(event) => {
        if (isDeleting) event.preventDefault();
      }}
      onClose={onClose}
    >
      <h2 id="delete-heading">Delete this meeting?</h2>
      <p id="delete-text">
        “{meeting.title}” will be gone for good.
        {meeting.status === 'live' && ' It is still running.'}
      </p>

      {error && (
        <p ref={errorElement} className="form-error" role="alert" tabIndex={-1}>
          {error.message}
        </p>
      )}
      {/* Cancel comes first, so it gets the focus when the dialog opens.
          aria-disabled keeps the focus on a button that `disabled` would drop. */}
      <div className="button-row">
        <button type="button" className="button" aria-disabled={isDeleting} onClick={cancel}>
          Cancel
        </button>
        <button
          type="button"
          className="button button-danger"
          aria-disabled={isDeleting}
          onClick={confirmDelete}
        >
          {isDeleting ? 'Deleting…' : 'Delete meeting'}
        </button>
      </div>
    </dialog>
  );
}
