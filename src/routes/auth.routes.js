const express = require("express");

const router = express.Router();

// IMPORT CONTROLLER
const authController = require(
  "../controllers/auth.controller"
);

// LOGIN
router.post(
  "/login",
  authController.login
);

// REGISTER
router.post(
  "/register",
  authController.register
);

// TOPUP
router.post(
  "/topup",
  authController.topupSaldo
);

router.post(
  "/forgot-password",
  authController.forgotPassword
);

module.exports = router;