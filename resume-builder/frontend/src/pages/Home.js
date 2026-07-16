import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getResumes, deleteResume } from "../api";
import styles from "./Home.module.css";

export default function Home() {
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchResumes = async () => {
    try {
      const { data } = await getResumes();
      setResumes(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchResumes(); }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this resume?")) return;
    await deleteResume(id);
    setResumes((prev) => prev.filter((r) => r.id !== id));
  };

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1>Resume <span>Builder</span></h1>
        <button className={styles.btnPrimary} onClick={() => navigate("/create")}>
          + New Resume
        </button>
      </header>

      {loading ? (
        <p className={styles.info}>Loading...</p>
      ) : resumes.length === 0 ? (
        <div className={styles.empty}>
          <p>No resumes yet. Create your first one!</p>
          <button className={styles.btnPrimary} onClick={() => navigate("/create")}>
            Get Started
          </button>
        </div>
      ) : (
        <div className={styles.grid}>
          {resumes.map((r) => (
            <div key={r.id} className={styles.card}>
              <div className={styles.cardInfo}>
                <h3>{r.full_name}</h3>
                <p>{r.email}</p>
                <small>{new Date(r.created_at).toLocaleDateString()}</small>
              </div>
              <div className={styles.cardActions}>
                <button onClick={() => navigate(`/preview/${r.id}`)}>Preview</button>
                <button onClick={() => navigate(`/edit/${r.id}`)}>Edit</button>
                <button className={styles.btnDanger} onClick={() => handleDelete(r.id)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
