import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getEvidence, getTransfers } from "../services/api";
import styles from "./Dashboard.module.css";

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ evidence: 0, pending: 0, transfers: 0 });
  const [recentEvidence, setRecentEvidence] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const [evRes, trRes] = await Promise.all([getEvidence(), getTransfers()]);
        const evidence = evRes.data;
        const transfers = trRes.data;
        const pending = transfers.filter((t) => t.status === "pending").length;
        setStats({ evidence: evidence.length, pending, transfers: transfers.length });
        setRecentEvidence(evidence.slice(-5).reverse());
      } catch {
        // silently fail — handled per-page
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  if (loading) return <div className="loading">Loading dashboard...</div>;

  return (
    <div className="page">
      <div className="page-header">
        <h2>Dashboard</h2>
        <span className="badge badge-officer" style={{ fontSize: "0.85rem" }}>
          Welcome, {user?.name}
        </span>
      </div>

      <div className={styles.statsGrid}>
        <div className={`card ${styles.statCard}`}>
          <div className={styles.statValue}>{stats.evidence}</div>
          <div className={styles.statLabel}>Total Evidence</div>
        </div>
        <div className={`card ${styles.statCard}`}>
          <div className={styles.statValue}>{stats.transfers}</div>
          <div className={styles.statLabel}>Total Transfers</div>
        </div>
        <div className={`card ${styles.statCard} ${styles.alert}`}>
          <div className={styles.statValue}>{stats.pending}</div>
          <div className={styles.statLabel}>Pending Transfers</div>
        </div>
      </div>

      <div className={`card ${styles.recentSection}`}>
        <h3 className={styles.sectionTitle}>Recent Evidence</h3>
        {recentEvidence.length === 0 ? (
          <div className="empty-state">No evidence registered yet.</div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>#</th>
                <th>Title</th>
                <th>Created By</th>
                <th>Date</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {recentEvidence.map((e) => (
                <tr key={e.id}>
                  <td>{e.id}</td>
                  <td>{e.title}</td>
                  <td>{e.creator?.name}</td>
                  <td>{new Date(e.created_at).toLocaleDateString()}</td>
                  <td>
                    <Link to={`/evidence/${e.id}`} className={styles.viewLink}>
                      View →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className={styles.quickActions}>
        <h3 className={styles.sectionTitle}>Quick Actions</h3>
        <div className={styles.actionGrid}>
          <Link to="/evidence" className={styles.actionCard}>
            <span className={styles.actionIcon}>📁</span>
            <span>View Evidence</span>
          </Link>
          <Link to="/transfers" className={styles.actionCard}>
            <span className={styles.actionIcon}>🔄</span>
            <span>Transfers</span>
          </Link>
          {(user?.role === "officer" || user?.role === "admin") && (
            <Link to="/evidence" className={styles.actionCard}>
              <span className={styles.actionIcon}>➕</span>
              <span>Register Evidence</span>
            </Link>
          )}
          {user?.role === "admin" && (
            <Link to="/admin" className={styles.actionCard}>
              <span className={styles.actionIcon}>⚙️</span>
              <span>Admin Panel</span>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}