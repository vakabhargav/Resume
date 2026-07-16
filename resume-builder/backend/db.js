const mysql = require("mysql2/promise");
require("dotenv").config();

let pool;

async function initDB() {
  // Connect without specifying database first
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
  });

  // Create DB and tables if they don't exist
  await conn.query(`CREATE DATABASE IF NOT EXISTS \`${process.env.DB_NAME}\``);
  await conn.query(`USE \`${process.env.DB_NAME}\``);

  await conn.query(`
    CREATE TABLE IF NOT EXISTS resumes (
      id INT AUTO_INCREMENT PRIMARY KEY,
      full_name VARCHAR(100) NOT NULL,
      email VARCHAR(100) NOT NULL,
      phone VARCHAR(20),
      address VARCHAR(255),
      summary TEXT,
      profile_image LONGTEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);

  // Add profile_image column to existing DB (safe for all MySQL versions)
  const [cols] = await conn.query(`
    SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS
    WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'resumes' AND COLUMN_NAME = 'profile_image'
  `, [process.env.DB_NAME]);
  if (cols.length === 0) {
    await conn.query(`ALTER TABLE resumes ADD COLUMN profile_image LONGTEXT`);
    console.log("✅ Added profile_image column");
  }

  await conn.query(`
    CREATE TABLE IF NOT EXISTS experiences (
      id INT AUTO_INCREMENT PRIMARY KEY,
      resume_id INT NOT NULL,
      company VARCHAR(100),
      position VARCHAR(100),
      start_date VARCHAR(20),
      end_date VARCHAR(20),
      description TEXT,
      FOREIGN KEY (resume_id) REFERENCES resumes(id) ON DELETE CASCADE
    )
  `);

  await conn.query(`
    CREATE TABLE IF NOT EXISTS educations (
      id INT AUTO_INCREMENT PRIMARY KEY,
      resume_id INT NOT NULL,
      institution VARCHAR(100),
      degree VARCHAR(100),
      field_of_study VARCHAR(100),
      start_date VARCHAR(20),
      end_date VARCHAR(20),
      FOREIGN KEY (resume_id) REFERENCES resumes(id) ON DELETE CASCADE
    )
  `);

  await conn.query(`
    CREATE TABLE IF NOT EXISTS skills (
      id INT AUTO_INCREMENT PRIMARY KEY,
      resume_id INT NOT NULL,
      skill_name VARCHAR(100),
      FOREIGN KEY (resume_id) REFERENCES resumes(id) ON DELETE CASCADE
    )
  `);

  await conn.end();

  // Now create the pool with the database specified
  pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
  });

  console.log("✅ MySQL connected and database ready");
  return pool;
}

// Proxy so routes can use db.query() before pool is assigned
const handler = {
  get(_, prop) {
    if (!pool) throw new Error("Database not initialized yet");
    return pool[prop].bind(pool);
  },
};

module.exports = { initDB, db: new Proxy({}, handler) };
