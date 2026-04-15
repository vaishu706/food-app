import { Outlet, Link } from 'react-router-dom'

export default function Root() {
  return (
    <div className="app-shell">
      <header>
        <h1>Food Bridge</h1>
        <nav>
          <Link to="/">Login</Link>
          <Link to="/signup">Signup</Link>
          <Link to="/donor">Donor</Link>
          <Link to="/volunteer">Volunteer</Link>
          <Link to="/ngo">NGO</Link>
        </nav>
      </header>
      <main>
        <Outlet />
      </main>
    </div>
  )
}
