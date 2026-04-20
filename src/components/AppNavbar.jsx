import { Link, NavLink } from 'react-router-dom';

const navClassName = ({ isActive }) =>
  `nav-link ${isActive ? 'active fw-semibold' : ''}`;

export default function AppNavbar() {
  return (
    <nav className="navbar navbar-expand-lg sticky-top app-nav">
      <div className="container">
        <Link to="/" className="navbar-brand fw-bold">
          English Library
        </Link>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#main-navbar"
        >
          <span className="navbar-toggler-icon" />
        </button>

        <div className="collapse navbar-collapse" id="main-navbar">
          <ul className="navbar-nav ms-auto gap-lg-2">
            <li className="nav-item">
              <NavLink to="/" end className={navClassName}>
                Tu vung
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink to="/favorites" className={navClassName}>
                Yeu thich
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink to="/quiz" className={navClassName}>
                Quiz
              </NavLink>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
}
