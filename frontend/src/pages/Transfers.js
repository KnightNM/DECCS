import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { getTransfers, resolveTransfer } from "../services/api";
import styles from "./Transfers.module.css";

export default function Transfers() {
  const { user } = useAuth();
  const [transfers, setTransfers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [resolving, setResolving] = useState({});

  const fetchTransfers = async () => {
    try {
      const res = await getTransfers();
      setTransfers(res.data);
    } catch {
      setError("Failed to load transfers.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchTransfers(); }, []);

  const handleResolve = async (transferId, status) => {
    setResolving((r) => ({ ...r, [transferId]: true }));
    try {
      await resolveTransfer(transferId, status);
      fetchTransfers();
    } catch (err) {
      alert(err.response?.data?.detail || "Action failed.");
    } finally {
      setResolving((r) => ({ ...r, [transferId]: false }));
    }
  };

  if (loading) return <div className="loading">Loading transfers...</div>;

  return (
    <div className="page">
      <div className="page-header">
        <h2>Transfer Management</h2>
      </div>

      {error && <div className="error-msg">{error}</div>}

      <div className="card">
        {transfers.length === 0 ? (
          <div className="empty-state">No transfers found.</div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Evidence</th>
                <th>From</th>
                <th>To</th>
                <th>Status</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {transfers.map((t) => (
                <tr key={t.id}>
                  <td>#{t.id}</td>
                  <td>Evidence #{t.evidence_id}</td>
                  <td>{t.sender?.name}</td>
                  <td>{t.receiver?.name}</td>
                  <td>
                    <span className={`badge badge-${t.status}`}>
                      {t.status}
                    </span>
                  </td>
                  <td>{new Date(t.created_at).toLocaleDateString()}</td>
                  <td>
                    {t.status === "pending" ? (
                      <div className={styles.actions}>
                        <button
                          className="btn-primary"
                          onClick={() => handleResolve(t.id, "accepted")}
                          disabled={resolving[t.id]}
                        >
                          Accept
                        </button>
                        <button
                          className="btn-danger"
                          onClick={() => handleResolve(t.id, "rejected")}
                          disabled={resolving[t.id]}
                        >
                          Reject
                        </button>
                      </div>
                    ) : (
                      <span className={styles.resolved}>Resolved</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}