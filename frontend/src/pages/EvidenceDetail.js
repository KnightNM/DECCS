import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  getEvidenceById,
  getEvidenceFiles,
  getCustodyLogs,
  uploadEvidenceFile,
  verifyFile,
  downloadFile,
  getUsers,
  createTransfer,
} from "../services/api";
import styles from "./EvidenceDetail.module.css";

export default function EvidenceDetail() {
  const { id } = useParams();
  const { user } = useAuth();

  const canUpload = user?.role === "officer" || user?.role === "admin";
  const canVerify = user?.role === "analyst" || user?.role === "admin";
  const canTransfer = user?.role === "officer" || user?.role === "admin";

  const [evidence, setEvidence] = useState(null);
  const [files, setFiles] = useState([]);
  const [logs, setLogs] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Upload state
  const [uploadFile, setUploadFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  // Verify state
  const [verifyResults, setVerifyResults] = useState({});
  const [verifying, setVerifying] = useState({});

  // Transfer state
  const [showTransfer, setShowTransfer] = useState(false);
  const [transferTo, setTransferTo] = useState("");
  const [transferring, setTransferring] = useState(false);
  const [transferError, setTransferError] = useState("");
  const [transferSuccess, setTransferSuccess] = useState("");

  const fetchAll = async () => {
    try {
      const [evRes, filesRes, logsRes] = await Promise.all([
        getEvidenceById(id),
        getEvidenceFiles(id),
        getCustodyLogs(id),
      ]);
      setEvidence(evRes.data);
      setFiles(filesRes.data);
      setLogs(logsRes.data);

      if (canTransfer) {
        const uRes = await getUsers();
        setUsers(uRes.data.filter((u) => u.id !== user.id));
      }
    } catch {
      setError("Failed to load evidence details.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAll(); }, [id]);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!uploadFile) return;
    setUploading(true);
    setUploadError("");
    try {
      await uploadEvidenceFile(id, uploadFile);
      setUploadFile(null);
      e.target.reset();
      fetchAll();
    } catch (err) {
      setUploadError(err.response?.data?.detail || "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const handleVerify = async (fileId) => {
    setVerifying((v) => ({ ...v, [fileId]: true }));
    try {
      const res = await verifyFile(id, fileId);
      setVerifyResults((r) => ({ ...r, [fileId]: res.data }));
      fetchAll(); // refresh logs
    } catch (err) {
      setVerifyResults((r) => ({
        ...r,
        [fileId]: { error: err.response?.data?.detail || "Verification failed." },
      }));
    } finally {
      setVerifying((v) => ({ ...v, [fileId]: false }));
    }
  };

  const handleDownload = async (fileId, filename) => {
    try {
      const res = await downloadFile(id, fileId);
      const url = URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      alert("Download failed.");
    }
  };

  const handleTransfer = async (e) => {
    e.preventDefault();
    setTransferring(true);
    setTransferError("");
    setTransferSuccess("");
    try {
      await createTransfer({ evidence_id: parseInt(id), to_user: parseInt(transferTo) });
      setTransferSuccess("Transfer initiated successfully.");
      setShowTransfer(false);
      setTransferTo("");
      fetchAll();
    } catch (err) {
      setTransferError(err.response?.data?.detail || "Transfer failed.");
    } finally {
      setTransferring(false);
    }
  };

  if (loading) return <div className="loading">Loading evidence...</div>;
  if (error) return <div className="page"><div className="error-msg">{error}</div></div>;

  return (
    <div className="page">
      <div className="page-header">
        <h2>Evidence #{evidence.id}</h2>
        {canTransfer && (
          <button className="btn-primary" onClick={() => setShowTransfer((s) => !s)}>
            {showTransfer ? "Cancel Transfer" : "Initiate Transfer"}
          </button>
        )}
      </div>

      {/* Metadata */}
      <div className={`card ${styles.metaCard}`}>
        <div className={styles.metaGrid}>
          <div className={styles.metaItem}>
            <span className={styles.metaLabel}>Title</span>
            <span className={styles.metaValue}>{evidence.title}</span>
          </div>
          <div className={styles.metaItem}>
            <span className={styles.metaLabel}>Registered By</span>
            <span className={styles.metaValue}>{evidence.creator?.name}</span>
          </div>
          <div className={styles.metaItem}>
            <span className={styles.metaLabel}>Date</span>
            <span className={styles.metaValue}>
              {new Date(evidence.created_at).toLocaleString()}
            </span>
          </div>
          <div className={styles.metaItem} style={{ gridColumn: "1 / -1" }}>
            <span className={styles.metaLabel}>Description</span>
            <span className={styles.metaValue}>
              {evidence.description || "—"}
            </span>
          </div>
        </div>
      </div>

      {/* Transfer form */}
      {showTransfer && (
        <div className={`card ${styles.section}`}>
          <h3 className={styles.sectionTitle}>Initiate Transfer</h3>
          {transferError && <div className="error-msg">{transferError}</div>}
          <form onSubmit={handleTransfer} className={styles.inlineForm}>
            <div className="form-group" style={{ flex: 1, marginBottom: 0 }}>
              <label>Transfer To</label>
              <select
                value={transferTo}
                onChange={(e) => setTransferTo(e.target.value)}
                required
              >
                <option value="">Select user...</option>
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name} ({u.role})
                  </option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              className="btn-primary"
              disabled={transferring}
              style={{ alignSelf: "flex-end" }}
            >
              {transferring ? "Submitting..." : "Submit Transfer"}
            </button>
          </form>
        </div>
      )}

      {transferSuccess && (
        <div className={styles.successMsg}>{transferSuccess}</div>
      )}

      {/* Files */}
      <div className={`card ${styles.section}`}>
        <h3 className={styles.sectionTitle}>Files ({files.length})</h3>

        {canUpload && (
          <form onSubmit={handleUpload} className={styles.uploadForm}>
            {uploadError && <div className="error-msg">{uploadError}</div>}
            <div className={styles.uploadRow}>
              <input
                type="file"
                onChange={(e) => setUploadFile(e.target.files[0])}
                className={styles.fileInput}
                required
              />
              <button type="submit" className="btn-primary" disabled={uploading}>
                {uploading ? "Uploading..." : "Upload File"}
              </button>
            </div>
          </form>
        )}

        {files.length === 0 ? (
          <div className="empty-state">No files uploaded yet.</div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Filename</th>
                <th>SHA-256 Hash</th>
                <th>Uploaded By</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {files.map((f) => {
                const result = verifyResults[f.id];
                return (
                  <>
                    <tr key={f.id}>
                      <td>{f.original_filename}</td>
                      <td>
                        <code className={styles.hash}>{f.hash_value}</code>
                      </td>
                      <td>{f.uploader?.name}</td>
                      <td>{new Date(f.uploaded_at).toLocaleDateString()}</td>
                      <td>
                        <div className={styles.fileActions}>
                          <button
                            className="btn-secondary"
                            onClick={() => handleDownload(f.id, f.original_filename)}
                          >
                            Download
                          </button>
                          {canVerify && (
                            <button
                              className="btn-primary"
                              onClick={() => handleVerify(f.id)}
                              disabled={verifying[f.id]}
                            >
                              {verifying[f.id] ? "Verifying..." : "Verify"}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                    {result && (
                      <tr key={`result-${f.id}`}>
                        <td colSpan={5}>
                          <div className={result.intact ? styles.verifyPass : result.error ? styles.verifyFail : styles.verifyFail}>
                            {result.error ? (
                              <span>❌ Error: {result.error}</span>
                            ) : result.intact ? (
                              <span>✅ Integrity verified — file is intact</span>
                            ) : (
                              <span>
                                ⚠️ TAMPERED — Stored: <code>{result.stored_hash}</code>{" "}
                                | Computed: <code>{result.computed_hash}</code>
                              </span>
                            )}
                          </div>
                        </td>
                      </tr>
                    )}
                  </>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Custody Log */}
      <div className={`card ${styles.section}`}>
        <h3 className={styles.sectionTitle}>Chain of Custody Log</h3>
        {logs.length === 0 ? (
          <div className="empty-state">No log entries yet.</div>
        ) : (
          <div className={styles.logList}>
            {logs.map((log) => (
              <div key={log.id} className={styles.logEntry}>
                <div className={styles.logMeta}>
                  <span className={styles.logAction}>{log.action}</span>
                  <span className={styles.logUser}>{log.user?.name}</span>
                  <span className={styles.logTime}>
                    {new Date(log.timestamp).toLocaleString()}
                  </span>
                </div>
                {log.remarks && (
                  <div className={styles.logRemarks}>{log.remarks}</div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}