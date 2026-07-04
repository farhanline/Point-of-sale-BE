const express = require("express");
const router = express.Router();
const shiftController = require("../controllers/shift.controller");

router.get("/status", shiftController.getShiftStatus);
router.post("/open", shiftController.openShift);
router.post("/close", shiftController.closeShift);
router.get("/history", shiftController.getShiftHistory);

module.exports = router;
