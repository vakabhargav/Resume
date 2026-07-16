const express = require("express");
const router = express.Router();
const { db } = require("../db");

// Get all resumes
router.get("/", async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM resumes ORDER BY created_at DESC");
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get single resume with all details
router.get("/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const [[resume]] = await db.query("SELECT * FROM resumes WHERE id = ?", [id]);
    if (!resume) return res.status(404).json({ error: "Resume not found" });

    const [experiences] = await db.query("SELECT * FROM experiences WHERE resume_id = ?", [id]);
    const [educations] = await db.query("SELECT * FROM educations WHERE resume_id = ?", [id]);
    const [skills] = await db.query("SELECT * FROM skills WHERE resume_id = ?", [id]);

    res.json({ ...resume, experiences, educations, skills });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create resume
router.post("/", async (req, res) => {
  const { full_name, email, phone, address, summary, profile_image, experiences, educations, skills } = req.body;
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    const [result] = await conn.query(
      "INSERT INTO resumes (full_name, email, phone, address, summary, profile_image) VALUES (?, ?, ?, ?, ?, ?)",
      [full_name, email, phone, address, summary, profile_image || null]
    );
    const resumeId = result.insertId;

    for (const exp of experiences || []) {
      await conn.query(
        "INSERT INTO experiences (resume_id, company, position, start_date, end_date, description) VALUES (?, ?, ?, ?, ?, ?)",
        [resumeId, exp.company, exp.position, exp.start_date, exp.end_date, exp.description]
      );
    }

    for (const edu of educations || []) {
      await conn.query(
        "INSERT INTO educations (resume_id, institution, degree, field_of_study, start_date, end_date) VALUES (?, ?, ?, ?, ?, ?)",
        [resumeId, edu.institution, edu.degree, edu.field_of_study, edu.start_date, edu.end_date]
      );
    }

    for (const sk of skills || []) {
      await conn.query("INSERT INTO skills (resume_id, skill_name) VALUES (?, ?)", [resumeId, sk.skill_name]);
    }

    await conn.commit();
    res.status(201).json({ id: resumeId, message: "Resume created successfully" });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ error: err.message });
  } finally {
    conn.release();
  }
});

// Update resume
router.put("/:id", async (req, res) => {
  const { id } = req.params;
  const { full_name, email, phone, address, summary, profile_image, experiences, educations, skills } = req.body;
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    await conn.query(
      "UPDATE resumes SET full_name=?, email=?, phone=?, address=?, summary=?, profile_image=? WHERE id=?",
      [full_name, email, phone, address, summary, profile_image || null, id]
    );

    // Replace related records
    await conn.query("DELETE FROM experiences WHERE resume_id = ?", [id]);
    await conn.query("DELETE FROM educations WHERE resume_id = ?", [id]);
    await conn.query("DELETE FROM skills WHERE resume_id = ?", [id]);

    for (const exp of experiences || []) {
      await conn.query(
        "INSERT INTO experiences (resume_id, company, position, start_date, end_date, description) VALUES (?, ?, ?, ?, ?, ?)",
        [id, exp.company, exp.position, exp.start_date, exp.end_date, exp.description]
      );
    }

    for (const edu of educations || []) {
      await conn.query(
        "INSERT INTO educations (resume_id, institution, degree, field_of_study, start_date, end_date) VALUES (?, ?, ?, ?, ?, ?)",
        [id, edu.institution, edu.degree, edu.field_of_study, edu.start_date, edu.end_date]
      );
    }

    for (const sk of skills || []) {
      await conn.query("INSERT INTO skills (resume_id, skill_name) VALUES (?, ?)", [id, sk.skill_name]);
    }

    await conn.commit();
    res.json({ message: "Resume updated successfully" });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ error: err.message });
  } finally {
    conn.release();
  }
});

// Delete resume
router.delete("/:id", async (req, res) => {
  const { id } = req.params;
  try {
    await db.query("DELETE FROM resumes WHERE id = ?", [id]);
    res.json({ message: "Resume deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
