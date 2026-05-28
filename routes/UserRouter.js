const express = require("express");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const User = require("../db/userModel");
const router = express.Router();

router.post("/", async (request, response) => {});

router.get("/list", async (request, response) => {
  try {
    const users = await User.find().select("_id first_name last_name");
    response.json(users);
  } catch (err) {
    response.status(500).json({ message: err.message });
  }
});

router.get("/:param", async (req, res) => {
  try {
    const { param } = req.params;
    const user = await User.findById(param).select(
      "_id first_name last_name location description occupation"
    );

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


module.exports = router;
