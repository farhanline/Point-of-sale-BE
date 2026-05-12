const express = require("express");

const router = express.Router();

const transaksiController = require("../controllers/transaksi.controller");

// ==============================
// TRANSAKSI
// ==============================
router.post(
  "/",
  transaksiController.createTransaksi
);

// ==============================
// HOLD
// ==============================
router.post(
  "/hold",
  transaksiController.holdTransaksi
);

router.get(
  "/hold",
  transaksiController.getHold
);

router.get(
  "/hold/:id",
  transaksiController.recallHold
);

router.delete(
  "/hold/:id",
  transaksiController.deleteHold
);

// ==============================
// HITUNG TOTAL
// ==============================
router.post(
  "/hitung",
  transaksiController.hitungTotal
);

// ==============================
// HISTORY
// ==============================
router.get(
  "/history",
  transaksiController.getHistory
);

// ==============================
// GET ALL TRANSAKSI
// ==============================
router.get("/all", (req, res) => {
  res.json({
    success: true,
    message: "Route transaksi aktif"
  });
});

module.exports = router;