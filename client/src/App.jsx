import { lazy, Suspense } from 'react';
import { Link, NavLink, Route, Routes } from 'react-router';
import DashboardPage from './pages/DashboardPage.jsx';
import LivePage from './pages/LivePage.jsx';
import NewMeetingPage from './pages/NewMeetingPage.jsx';

// For trying out Penny. Left out of the production build.
const PennyPage = import.meta.env.DEV ? lazy(() => import('./pages/PennyPage.jsx')) : null;

function NotFoundPage() {
  return (
    <section className="card">
      <h1>Page not found</h1>
      <p>
        Nothing lives here. <Link to="/">Go to the dashboard</Link>
      </p>
    </section>
  );
}

export default function App() {
  return (
    <>
      <header className="site-header">
        <div className="site-header-inner">
          <Link to="/" className="brand">
            MeetCost
          </Link>
          <nav aria-label="Main">
            <NavLink to="/" end>
              Dashboard
            </NavLink>
            <NavLink to="/new">New meeting</NavLink>
          </nav>
        </div>
      </header>

      <main>
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/new" element={<NewMeetingPage />} />
          <Route path="/live/:id" element={<LivePage />} />
          {PennyPage && (
            <Route
              path="/penny"
              element={
                <Suspense fallback={null}>
                  <PennyPage />
                </Suspense>
              }
            />
          )}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
    </>
  );
}
