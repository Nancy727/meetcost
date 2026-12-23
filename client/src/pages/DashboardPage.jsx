import { Link } from 'react-router';

// Placeholder: the real dashboard is task 8.
export default function DashboardPage() {
  return (
    <section className="card">
      <h1>Dashboard</h1>
      <p>Your weekly costs will appear here soon.</p>
      <Link to="/new" className="button button-primary">
        New meeting
      </Link>
    </section>
  );
}
