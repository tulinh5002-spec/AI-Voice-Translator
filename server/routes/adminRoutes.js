const express = require("express");

const dashboardRoutes = require("./admin/dashboardRoutes");
const userRoutes = require("./admin/userRoutes");
const translationRoutes = require("./admin/translationRoutes");
const fileRoutes = require("./admin/fileRoutes");
const languageRoutes = require("./admin/languageRoutes");
const aiRoutes = require("./admin/aiRoutes");
const feedbackRoutes = require("./admin/feedbackRoutes");
const reportRoutes = require("./admin/reportRoutes");
const router = express.Router();




router.use("/dashboard", dashboardRoutes);
router.use("/users", userRoutes);
router.use("/translations", translationRoutes);
router.use("/files", fileRoutes);
router.use("/languages", languageRoutes);
router.use("/ai", aiRoutes);
router.use("/feedback", feedbackRoutes);
router.use("/reports", reportRoutes);
module.exports = router;