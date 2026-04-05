import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getEvidence, createEvidence } from "../services/api";
import styles from "./EvidenceList.module.css";

export default function EvidenceList() {
  const { user } = useAuth();
  const canCreate = user?.role === "officer" || user?.role === "admin";

  const [evidence, setEvidence] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: "", description: "" });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const fetchEvidence = async () => {
    try {
      const res = await getEvidence();
      setEvidence(res.data);
    } catch {
      setError("Failed to load evidence.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchEvidence(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      await createEvidence(form);
      setForm({ title: "", description: "" });
      setShowForm(false);
      fetchEvidence();
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to create evidence.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="loading">Loading evidence...</div>;

  return (
    <div className="page">
      <div className="page-header">
        <h2>Evidence Registry</h2>
        {canCreate && (
          <button
            className="btn-primary"
            onClick={() => setShowForm((s) => !s)}
          >
            {showForm ? "Cancel" : "+ Register Evidence"}
          </button>
        )}
      </div>

      {error && <div className="error-msg">{error}</div>}

      {showForm && (
        <div className={`card ${styles.formCard}`}>
          <h3 className={styles.formTitle}>Register New Evidence</h3>
          <form onSubmit={handleCreate}>
            <div className="form-group">
              <label>Title *</label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Suspect mobile device"
                required
              />
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Details about the evidence item..."
              />
            </div>
            <div className={styles.formActions}>
              <button type="submit" className="btn-primary" disabled={submitting}>
                {submitting ? "Registering..." : "Register"}
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="card">
        {evidence.length === 0 ? (
          <div className="empty-state">No evidence registered yet.</div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Title</th>
                <th>Description</th>
                <th>Registered By</th>
                <th>Date</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {evidence.map((e) => (
                <tr key={e.id}>
                  <td>#{e.id}</td>
                  <td>{e.title}</td>
                  <td className={styles.desc}>
                    {e.description || <span className={styles.none}>—</span>}
                  </td>
                  <td>{e.creator?.name}</td>
                  <td>{new Date(e.created_at).toLocaleDateString()}</td>
                  <td>
                    <Link to={`/evidence/${e.id}`} className="btn-secondary" style={{ textDecoration: "none", padding: "4px 12px" }}>
                      View
                    </Link>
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