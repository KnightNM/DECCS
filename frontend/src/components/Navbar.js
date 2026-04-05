import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import styles from "./Navbar.module.css";

export default function Navbar() {
  const { user, logoutUser, hasRole } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logoutUser();
    navigate("/login");
  };

  if (!user) return null;

  return (
    <nav className={styles.navbar}>
      <div className={styles.brand}>
        <Link to="/dashboard">DECCS</Link>
      </div>
      <ul className={styles.links}>
        <li><Link to="/dashboard">Dashboard</Link></li>
        <li><Link to="/evidence">Evidence</Link></li>
        <li><Link to="/transfers">Transfers</Link></li>
        {hasRole("admin") && <li><Link to="/admin">Admin</Link></li>}
      </ul>
      <div className={styles.userInfo}>
        <span className={styles.role}>{user.role}</span>
        <span>{user.name}</span>
        <button onClick={handleLogout} className={styles.logoutBtn}>
          Logout
        </button>
      </div>
    </nav>
  );
}