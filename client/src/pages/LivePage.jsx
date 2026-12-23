import { useEffect, useRef } from 'react';
import { useParams } from 'react-router';

// Placeholder: the running cost and End meeting are task 7.
export default function LivePage() {
  const { id } = useParams();
  const heading = useRef(null);

  // The form has gone, so move the keyboard and screen reader here.
  useEffect(() => {
    heading.current.focus();
  }, []);

  return (
    <section className="card">
      <h1 ref={heading} tabIndex={-1}>
        Live meeting
      </h1>
      <p>The running cost will appear here soon.</p>
      <p className="muted">Meeting ID: {id}</p>
    </section>
  );
}
