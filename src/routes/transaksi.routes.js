const express = require("express");

const router = express.Router();

const {
  createTransaksi,
  holdTransaksi,
  getHold,
  recallHold,
  getHistory,
  getAllTransaksi,
  getKas,
  getDashboard
} = require("../controllers/transaksi.controller");


// TRANSAKSI
router.post("/", createTransaksi);

// HOLD
router.post("/hold", holdTransaksi);

router.get("/hold", getHold);

router.get("/hold/:id", recallHold);

// HISTORY
router.get("/history", getHistory);

// GET ALL TRANSAKSI
router.get("/", getAllTransaksi);

// GET KAS
router.get("/kas", getKas);

router.get("/dashboard", getDashboard);

module.exports = router;