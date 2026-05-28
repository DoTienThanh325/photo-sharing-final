const Photo = require('../db/photoModel');
const express = require('express');
const router = express.Router();
const authMiddleware = require('../authMiddleware/authMiddleware');

router.post('/commentsOfPhoto/:photo_id', authMiddleware, async (req, res) => {
    try {
        const {photo_id} = req.params;
        const comment = req.body;
        
        const photo = await Photo.findOneAndUpdate(
            {_id: photo_id},
            {
                $push: {
                    comments: comment,
                }
            },
            {
                new: true, 
                runValidators: true
            }
        );

        if(!photo) {
            return res.status(400).json({message: "Không tìm thấy ảnh"});
        }

        res.status(200).json({message: "Thêm comment thành công", photo: photo});
    } catch(err) {
        return res.status(400).json({err: err.message});
    }
});

module.exports = router;