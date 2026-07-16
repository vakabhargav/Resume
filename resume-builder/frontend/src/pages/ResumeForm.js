import React, { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { createResume, getResume, updateResume } from "../api";
import styles from "./ResumeForm.module.css";

const emptyExp = { company: "", position: "", start_date: "", end_date: "", description: "" };
const emptyEdu = { institution: "", degree: "", field_of_study: "", start_date: "", end_date: "" };

export default function ResumeForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);
  const fileInputRef = useRef();

  const [form, setForm] = useState({
    full_name: "", email: "", phone: "", address: "", summary: "",
    profile_image: null,
    experiences: [{ ...emptyExp }],
    educations: [{ ...emptyEdu }],
    skills: [{ skill_name: "" }],
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isEdit) {
      getResume(id).then(({ data }) => setForm(data)).catch(() => setError("Failed to load resume."));
    }
  }, [id, isEdit]);

  const handleBasic = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setError("Image must be under 2MB");
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => setForm((f) => ({ ...f, profile_image: reader.result }));
    reader.readAsDataURL(file);
  };

  const handleList = (section, index, field, value) => {
    setForm((f) => {
      const updated = [...f[section]];
      updated[index] = { ...updated[index], [field]: value };
      return { ...f, [section]: updated };
    });
  };

  const addItem = (section, template) =>
    setForm((f) => ({ ...f, [section]: [...f[section], { ...template }] }));

  const removeItem = (section, index) =>
    setForm((f) => ({ ...f, [section]: f[section].filter((_, i) => i !== index) }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      if (isEdit) {
        await updateResume(id, form);
      } else {
        const { data } = await createResume(form);
        navigate(`/preview/${data.id}`);
        return;
      }
      navigate(`/preview/${id}`);
    } catch (err) {
      const msg = err.response?.data?.error || err.message || "Unknown error";
      setError(`Failed to save: ${msg}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <button className={styles.back} onClick={() => navigate("/")}>← Back</button>
        <h1>{isEdit ? "Edit Resume" : "Create Resume"}</h1>
      </header>

      {error && <p className={styles.error}>{error}</p>}

      <form onSubmit={handleSubmit} className={styles.form}>
        {/* Personal Info */}
        <section className={styles.section}>
          <h2>Personal Information</h2>

          {/* Profile Image */}
          <div className={styles.imageUploadRow}>
            <div
              className={styles.imagePreview}
              onClick={() => fileInputRef.current.click()}
            >
              {form.profile_image ? (
                <img src={form.profile_image} alt="Profile" />
              ) : (
                <div className={styles.imagePlaceholder}>
                  <span>📷</span>
                  <p>Upload Photo</p>
                </div>
              )}
            </div>
            <div className={styles.imageActions}>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                style={{ display: "none" }}
                onChange={handleImageUpload}
              />
              <button type="button" className={styles.addBtn} onClick={() => fileInputRef.current.click()}>
                {form.profile_image ? "Change Photo" : "Upload Photo"}
              </button>
              {form.profile_image && (
                <button
                  type="button"
                  className={styles.remove}
                  onClick={() => setForm((f) => ({ ...f, profile_image: null }))}
                >
                  Remove
                </button>
              )}
              <small>JPG, PNG — max 2MB</small>
            </div>
          </div>
          <div className={styles.grid2}>
            <div className={styles.field}>
              <label>Full Name *</label>
              <input name="full_name" value={form.full_name} onChange={handleBasic} required />
            </div>
            <div className={styles.field}>
              <label>Email *</label>
              <input name="email" type="email" value={form.email} onChange={handleBasic} required />
            </div>
            <div className={styles.field}>
              <label>Phone</label>
              <input name="phone" value={form.phone || ""} onChange={handleBasic} />
            </div>
            <div className={styles.field}>
              <label>Address</label>
              <input name="address" value={form.address || ""} onChange={handleBasic} />
            </div>
          </div>
          <div className={styles.field}>
            <label>Professional Summary</label>
            <textarea name="summary" rows={4} value={form.summary || ""} onChange={handleBasic} />
          </div>
        </section>

        {/* Experience */}
        <section className={styles.section}>
          <h2>Work Experience</h2>
          {form.experiences.map((exp, i) => (
            <div key={i} className={styles.card}>
              <div className={styles.cardHeader}>
                <span>Experience {i + 1}</span>
                {form.experiences.length > 1 && (
                  <button type="button" className={styles.remove} onClick={() => removeItem("experiences", i)}>Remove</button>
                )}
              </div>
              <div className={styles.grid2}>
                <div className={styles.field}>
                  <label>Company</label>
                  <input value={exp.company} onChange={(e) => handleList("experiences", i, "company", e.target.value)} />
                </div>
                <div className={styles.field}>
                  <label>Position</label>
                  <input value={exp.position} onChange={(e) => handleList("experiences", i, "position", e.target.value)} />
                </div>
                <div className={styles.field}>
                  <label>Start Date</label>
                  <input value={exp.start_date} placeholder="e.g. Jan 2020" onChange={(e) => handleList("experiences", i, "start_date", e.target.value)} />
                </div>
                <div className={styles.field}>
                  <label>End Date</label>
                  <input value={exp.end_date} placeholder="e.g. Present" onChange={(e) => handleList("experiences", i, "end_date", e.target.value)} />
                </div>
              </div>
              <div className={styles.field}>
                <label>Description</label>
                <textarea rows={3} value={exp.description} onChange={(e) => handleList("experiences", i, "description", e.target.value)} />
              </div>
            </div>
          ))}
          <button type="button" className={styles.addBtn} onClick={() => addItem("experiences", emptyExp)}>
            + Add Experience
          </button>
        </section>

        {/* Education */}
        <section className={styles.section}>
          <h2>Education</h2>
          {form.educations.map((edu, i) => (
            <div key={i} className={styles.card}>
              <div className={styles.cardHeader}>
                <span>Education {i + 1}</span>
                {form.educations.length > 1 && (
                  <button type="button" className={styles.remove} onClick={() => removeItem("educations", i)}>Remove</button>
                )}
              </div>
              <div className={styles.grid2}>
                <div className={styles.field}>
                  <label>Institution</label>
                  <input value={edu.institution} onChange={(e) => handleList("educations", i, "institution", e.target.value)} />
                </div>
                <div className={styles.field}>
                  <label>Degree</label>
                  <input value={edu.degree} onChange={(e) => handleList("educations", i, "degree", e.target.value)} />
                </div>
                <div className={styles.field}>
                  <label>Field of Study</label>
                  <input value={edu.field_of_study} onChange={(e) => handleList("educations", i, "field_of_study", e.target.value)} />
                </div>
                <div className={styles.field}>
                  <label>Start Date</label>
                  <input value={edu.start_date} onChange={(e) => handleList("educations", i, "start_date", e.target.value)} />
                </div>
                <div className={styles.field}>
                  <label>End Date</label>
                  <input value={edu.end_date} onChange={(e) => handleList("educations", i, "end_date", e.target.value)} />
                </div>
              </div>
            </div>
          ))}
          <button type="button" className={styles.addBtn} onClick={() => addItem("educations", emptyEdu)}>
            + Add Education
          </button>
        </section>

        {/* Skills */}
        <section className={styles.section}>
          <h2>Skills</h2>
          <div className={styles.skillsGrid}>
            {form.skills.map((sk, i) => (
              <div key={i} className={styles.skillRow}>
                <input
                  placeholder="e.g. JavaScript"
                  value={sk.skill_name}
                  onChange={(e) => handleList("skills", i, "skill_name", e.target.value)}
                />
                {form.skills.length > 1 && (
                  <button type="button" className={styles.remove} onClick={() => removeItem("skills", i)}>✕</button>
                )}
              </div>
            ))}
          </div>
          <button type="button" className={styles.addBtn} onClick={() => addItem("skills", { skill_name: "" })}>
            + Add Skill
          </button>
        </section>

        <div className={styles.actions}>
          <button type="button" onClick={() => navigate("/")} className={styles.cancel}>Cancel</button>
          <button type="submit" className={styles.submit} disabled={saving}>
            {saving ? "Saving..." : isEdit ? "Update Resume" : "Create Resume"}
          </button>
        </div>
      </form>
    </div>
  );
}
