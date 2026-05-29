const express = require("express");
const path = require("path");
const fs = require("fs");
const getData = require("../../utils/dbQuery");

const router = express.Router();

router.get("/", async (req, res) => {
    try {
        const type = req.query.type || "";

        let sql = `
            SELECT
                f.id,
                f.user_id,
                u.full_name,
                u.email,
                f.file_name,
                f.file_path,
                f.file_type,
                f.created_at
            FROM media_files f
            LEFT JOIN users u ON f.user_id = u.id
            WHERE 1 = 1
        `;

        if (type === "audio") {
            sql += `
                AND (
                    f.file_type = 'audio'
                    OR f.file_name LIKE 'audio-%'
                )
            `;
        }

        if (type === "video") {
            sql += `
                AND (
                    f.file_type = 'video'
                    OR f.file_type LIKE 'video/%'
                )
                AND f.file_name NOT LIKE 'audio-%'
            `;
        }

        sql += ` ORDER BY f.created_at DESC`;

        const files = await getData(sql);

        return res.json({
            success: true,
            files,
        });
    } catch (error) {
        return res.status(500).json({
            message: "Lỗi lấy danh sách file",
            error: error.message,
        });
    }
});

router.delete("/:id", async (req, res) => {
    try {
        const { id } = req.params;

        const result = await getData(
            `
            SELECT file_path
            FROM media_files
            WHERE id = ?
            `,
            [id]
        );

        if (result.length === 0) {
            return res.status(404).json({
                message: "Không tìm thấy file",
            });
        }

        const filePath = result[0].file_path;

        const transcripts = await getData(
            `
            SELECT id
            FROM transcripts
            WHERE media_id = ?
            `,
            [id]
        );

        const transcriptIds = transcripts.map((item) => item.id);

        if (transcriptIds.length > 0) {
            await getData(
                `
                DELETE FROM translations
                WHERE transcript_id IN (?)
                `,
                [transcriptIds]
            );
        }

        await getData(
            `
            DELETE FROM translations
            WHERE media_id = ?
            `,
            [id]
        ).catch(() => { });

        await getData(
            `
            DELETE FROM subtitles
            WHERE media_id = ?
            `,
            [id]
        );

        await getData(
            `
            DELETE FROM transcripts
            WHERE media_id = ?
            `,
            [id]
        );

        await getData(
            `
            DELETE FROM media_files
            WHERE id = ?
            `,
            [id]
        );

        if (filePath && fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }

        return res.json({
            success: true,
            message: "Xóa file thành công",
        });
    } catch (error) {
        return res.status(500).json({
            message: "Lỗi xóa file",
            error: error.message,
        });
    }
});

router.get("/:id/view", async (req, res) => {
    try {
        const { id } = req.params;

        const result = await getData(
            `
            SELECT file_path, file_name
            FROM media_files
            WHERE id = ?
            `,
            [id]
        );

        if (result.length === 0) {
            return res.status(404).send("Không tìm thấy file");
        }

        const filePath = path.normalize(result[0].file_path);

        if (!fs.existsSync(filePath)) {
            return res.status(404).send("File không tồn tại trên server");
        }

        return res.sendFile(filePath);
    } catch (error) {
        return res.status(500).send("Lỗi xem file");
    }
});

router.get("/:id/download", async (req, res) => {
    try {
        const { id } = req.params;

        const result = await getData(
            `
            SELECT file_path, file_name
            FROM media_files
            WHERE id = ?
            `,
            [id]
        );

        if (result.length === 0) {
            return res.status(404).send("Không tìm thấy file");
        }

        const filePath = path.normalize(result[0].file_path);

        if (!fs.existsSync(filePath)) {
            return res.status(404).send("File không tồn tại trên server");
        }

        return res.download(filePath, result[0].file_name);
    } catch (error) {
        return res.status(500).send("Lỗi tải file");
    }
});

module.exports = router;