import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { getSummary, listMeetings } from '../api.js';
import DeleteDialog from '../components/DeleteDialog.jsx';
import Field from '../components/Field.jsx';
import MeetingList from '../components/MeetingList.jsx';
import MiniPenny from '../components/penny/MiniPenny.jsx';
import SummaryCards from '../components/SummaryCards.jsx';
import { getPennyLine, getWeekEnd, shiftWeek } from '../dashboard.js';
import { formatDay } from '../format.js';
import { DEPARTMENTS } from '../meetingForm.js';
import { useRequest } from '../useRequest.js';

export default function DashboardPage() {
  const [department, setDepartment] = useState('');
  // The Monday of the chosen week, or null for the server's current week.
  const [weekOf, setWeekOf] = useState(null);
  const [currentWeek, setCurrentWeek] = useState(null);
  const [meetingToDelete, setMeetingToDelete] = useState(null);
  const [notice, setNotice] = useState('');
  const weekHeading = useRef(null);
  const listHeading = useRef(null);

  const summary = useRequest(
    () => getSummary({ weekOf, department }),
    `${weekOf ?? 'current'}|${department}`
  );
  const list = useRequest(() => listMeetings({ department }), department);

  // Remember the current week, so its dates stay visible while loading.
  useEffect(() => {
    if (weekOf === null && summary.data) setCurrentWeek(summary.data.weekStart);
  }, [weekOf, summary.data]);

  const weekStart = weekOf ?? summary.data?.weekStart ?? currentWeek;

  // Asks again even when already on this week: a new week may have begun.
  function showCurrentWeek() {
    if (weekOf === null) summary.reload();
    else setWeekOf(null);
  }

  // The Try again button disappears, so move the focus to the heading above it.
  function retrySummary() {
    weekHeading.current.focus();
    summary.reload();
  }

  // The heading is gone if the page was left while a delete was still running.
  function reloadList() {
    listHeading.current?.focus();
    list.reload();
  }

  function changeDepartment(event) {
    setDepartment(event.target.value);
    setNotice('');
  }

  function openDelete(meeting) {
    setNotice('');
    setMeetingToDelete(meeting);
  }

  // The deleted meeting's button is gone, so reloadList moves the focus too.
  function showDeleted(message) {
    setNotice(message);
    summary.reload();
    reloadList();
  }

  return (
    <div className="dashboard">
      <title>Dashboard · MeetCost</title>
      <div className="dashboard-bar">
        <div className="dashboard-intro">
          <MiniPenny />
          <div>
            <h1>Dashboard</h1>
            <p className="penny-says">{getPennyLine(summary.data)}</p>
          </div>
        </div>
        <Link to="/new" className="button button-primary">
          New meeting
        </Link>
      </div>

      <Field id="department" label="Department">
        {(inputProps) => (
          <select
            {...inputProps}
            value={department}
            onChange={changeDepartment}
          >
            <option value="">All departments</option>
            {DEPARTMENTS.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        )}
      </Field>

      <section aria-labelledby="week-heading">
        <div className="dashboard-bar">
          <h2 id="week-heading" ref={weekHeading} tabIndex={-1}>
            {weekStart
              ? `${formatDay(weekStart)} to ${formatDay(getWeekEnd(weekStart))}`
              : 'This week'}
          </h2>
          <div className="button-row">
            <button
              type="button"
              className="button"
              disabled={!weekStart}
              onClick={() => setWeekOf(shiftWeek(weekStart, -1))}
            >
              Previous week
            </button>
            <button type="button" className="button" onClick={showCurrentWeek}>
              This week
            </button>
            <button
              type="button"
              className="button"
              disabled={!weekStart}
              onClick={() => setWeekOf(shiftWeek(weekStart, 1))}
            >
              Next week
            </button>
          </div>
        </div>
        <SummaryCards request={summary} onRetry={retrySummary} />
      </section>

      <section aria-labelledby="list-heading">
        <h2 id="list-heading" ref={listHeading} tabIndex={-1}>
          All meetings
        </h2>
        <p className={notice ? 'notice' : 'visually-hidden'} role="status">
          {notice}
        </p>
        <MeetingList
          request={list}
          department={department}
          onRetry={reloadList}
          onDelete={openDelete}
        />
      </section>

      {meetingToDelete && (
        <DeleteDialog
          meeting={meetingToDelete}
          onDeleted={showDeleted}
          onClose={() => setMeetingToDelete(null)}
        />
      )}
    </div>
  );
}
