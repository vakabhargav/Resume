import React, { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useReactToPrint } from "react-to-print";
import { getResume } from "../api";
import styles from "./ResumePreview.module.css";

export default function ResumePreview() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(true);
  const printRef = useRef();

  useEffect(() => {
    getResume(id)
      .then(({ data }) => setResume(data))
      .catch(() => navigate("/"))
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const handlePrint = useReactToPrint({ content: () => printRef.current });

  if (loading) return <p style={{ padding: "2rem" }}>Loading...</p>;
  if (!resume) return null;

  return (
    <div className={styles.page}>
      <div className={styles.toolbar}>
        <button className={styles.back} onClick={() => navigate("/")}>← Back</button>
        <div className={styles.toolbarActions}>
          <button onClick={() => navigate(`/edit/${id}`)}>Edit</button>
          <button className={styles.btnPrint} onClick={handlePrint}>Print / Save PDF</button>
        </div>
      </div>

      {/* Printable resume */}
      <div className={styles.resume} ref={printRef}>
        {/* Header */}
        <div className={styles.resumeHeader}>
          {resume.profile_image && (
            <img src={resume.profile_image} alt={resume.full_name} className={styles.profileImage} />
          )}
          <h1>{resume.full_name}</h1>
          <div className={styles.contact}>
            {resume.email && <span>{resume.email}</span>}
            {resume.phone && <span>{resume.phone}</span>}
            {resume.address && <span>{resume.address}</span>}
          </div>
        </div>

        {/* Summary */}
        {resume.summary && (
          <Section title="Summary">
            <p className={styles.summary}>{resume.summary}</p>
          </Section>
        )}

        {/* Experience */}
        {resume.experiences?.length > 0 && (
          <Section title="Work Experience">
            {resume.experiences.map((exp, i) => (
              <div key={i} className={styles.item}>
                <div className={styles.itemHeader}>
                  <strong>{exp.position}</strong>
                  <span className={styles.dates}>{exp.start_date}{exp.end_date ? ` – ${exp.end_date}` : ""}</span>
                </div>
                <div className={styles.subtitle}>{exp.company}</div>
                {exp.description && <p className={styles.desc}>{exp.description}</p>}
              </div>
            ))}
          </Section>
        )}

        {/* Education */}
        {resume.educations?.length > 0 && (
          <Section title="Education">
            {resume.educations.map((edu, i) => (
              <div key={i} className={styles.item}>
                <div className={styles.itemHeader}>
                  <strong>{edu.degree}{edu.field_of_study ? ` in ${edu.field_of_study}` : ""}</strong>
                  <span className={styles.dates}>{edu.start_date}{edu.end_date ? ` – ${edu.end_date}` : ""}</span>
                </div>
                <div className={styles.subtitle}>{edu.institution}</div>
              </div>
            ))}
          </Section>
        )}

        {/* Skills */}
        {resume.skills?.length > 0 && (
          <Section title="Skills">
            <div className={styles.skillTags}>
              {resume.skills.map((sk, i) => (
                <span key={i} className={styles.tag}>{sk.skill_name}</span>
              ))}
            </div>
          </Section>
        )}
      </div>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div style={{ marginBottom: "1.6rem" }}>
      <h2 style={{
        fontSize: "0.78rem",
        fontWeight: 800,
        textTransform: "uppercase",
        letterSpacing: "0.1em",
        paddingBottom: "0.5rem",
        marginBottom: "1rem",
        color: "#4f46e5",
        display: "flex",
        alignItems: "center",
        gap: "0.5rem",
      }}>
        <span style={{
          display: "inline-block",
          width: "28px",
          height: "3px",
          background: "linear-gradient(90deg, #4f46e5, #7c3aed)",
          borderRadius: "4px",
          flexShrink: 0,
        }} />
        {title}
        <span style={{
          flex: 1,
          height: "1px",
          background: "linear-gradient(90deg, #e0e7ff, transparent)",
          display: "inline-block",
        }} />
      </h2>
      {children}
    </div>
  );
}
