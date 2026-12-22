import { Link, useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import { supabase } from "../services/supabase";

export default function Navbar() {
  const { user } = useAuth();
  const navigate = useNavigate();

  async function logout() {
    await supabase.auth.signOut();
    navigate("/login");
  }

  return (
    <nav className="navbar">
      <Link to="/" className="brand">LinguaBridge</Link>
      {user && (
        <div className="links">
          <Link to="/matches">Partners</Link>
          <Link to="/lessons">Lessons</Link>
          <Link to="/profile">Profile</Link>
          <button className="link-btn" onClick={logout}>Log out</button>
        </div>
      )}
    </nav>
  );
}
