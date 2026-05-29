const db = require("../config/db");

const getData = (sql, params = []) => {
    return new Promise((resolve, reject) => {
        db.query(sql, params, (err, data) => {
            if (err) reject(err);
            else resolve(data);
        });
    });
};

module.exports = getData;