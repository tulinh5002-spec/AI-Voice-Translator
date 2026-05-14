const mysql = require("mysql2");
require("dotenv").config();

const db = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
});

db.connect((err) => {
    if (err) {
        console.log("❌ MySQL Connection Error:");
        console.log(err);
        return;
    }

    console.log("✅ MySQL Connected");

    db.query("SELECT 1 + 1 AS result", (err, result) => {
        if (err) {
            console.log("❌ Query test failed:", err);
            return;
        }

        console.log("✅ Database Query OK:", result[0]);
    });
});

module.exports = db;