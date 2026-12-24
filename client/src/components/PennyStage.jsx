// An empty panel for the 3D scene, which is added later.
// cost: rupees so far, or the final cost once the meeting has ended
// perMinute: rupees per minute
// status: 'live' or 'completed'
export default function PennyStage({ cost, perMinute, status }) {
  return <div className="card penny-stage" aria-hidden="true" />;
}
