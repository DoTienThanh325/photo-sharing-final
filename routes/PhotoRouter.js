const express = require("express");
const Photo = require("../db/photoModel");
const User = require("../db/userModel");
const path = require("path");
const multer = require("multer");
const fs = require('fs');
const router = express.Router();
const authMiddleware = require("../authMiddleware/authMiddleware");

router.post("/", async (request, response) => {});

router.get("/photosOfUser/:userId", async (req, res) => {
  try {
    const { userId } = req.params;

    const photos = await Photo.find({ user_id: userId }).select(
      "_id user_id comments file_name date_time"
    );

    if (!photos || photos.length === 0) {
      return res.status(404).json({ message: "No photos found" });
    }

    return res.json(photos);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, "../images"));
  },

  filename: function (req, file, cb) {
    const uniqueName = Date.now() + "-" + file.originalname;
    cb(null, uniqueName);
  },
});

const upload = multer({ storage: storage });

router.post(
  "/photos/new",
  authMiddleware,
  upload.single("photo"),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          message: "No file uploaded",
        });
      }
  
      const userId = req.body.user_id;
  
      if (!userId) {
        return res.status(400).json({
          message: "Missing user_id",
        });
      }
  
      const user = await User.findById(userId);
  
      if (!user) {
        return res.status(404).json({
          message: "User not found",
        });
      }
  
      // Đếm số ảnh hiện có của user
      const photoCount = await Photo.countDocuments({
        user_id: userId,
      });
  
      const nextIndex = photoCount + 1;
  
      // Lấy đuôi file gốc: .jpg, .png, .jpeg,...
      const ext = path.extname(req.file.originalname);
      const cleanName = user.last_name.trim().toLowerCase().replace(" ", "");
  
      const newFileName = `${cleanName}${nextIndex}${ext}`;
  
      const oldPath = req.file.path;
      const newPath = path.join(__dirname, "../images", newFileName);
  
      // Đổi tên file từ tên tạm sang tên mong muốn
      fs.renameSync(oldPath, newPath);
  
      const newPhoto = await Photo.create({
        file_name: newFileName,
        date_time: new Date(),
        user_id: userId,
        comments: [],
      });
  
      return res.status(200).json({
        message: "Upload photo successfully",
        photo: newPhoto,
        image_url: `${req.protocol}://${req.get("host")}/images/${newFileName}`,
      });
    } catch (err) {
      console.error(err);
      return res.status(500).json({
        message: "Upload photo failed",
      });
    }
  }
);

module.exports = router;
