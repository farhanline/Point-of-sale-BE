const express = require("express");

const router = express.Router();

const {
  getAllMember
} = require("../controllers/member.controller");

router.get("/", getAllMember);

module.exports = router;