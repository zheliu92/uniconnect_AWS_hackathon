function SpotsLeftBadge({ spotsLeft, capacity }) {
  if (spotsLeft === 0) {
    return <span className="badge badge-danger">Waitlist</span>;
  }

  if (spotsLeft <= capacity * 0.1) {
    return <span className="badge badge-warning">{spotsLeft} spots left</span>;
  }

  return <span className="badge badge-success">{spotsLeft} spots left</span>;
}

export default SpotsLeftBadge;
