const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const express = require('express');
const router = express.Router();
const User = require("../db/userModel")
const authMiddleware = require("../authMiddleware/authMiddleware");

router.post('/login', async (req, res) => {
    try {
        const {login_name, password} = req.body;
        const userLogin = await User.findOne({login_name}).select("_id login_name first_name last_name password");

        if(!userLogin) {
            return res.status(401).json({message: 'User not found'});
        }

        const match = await bcrypt.compare(password, userLogin.password);
        if(!match) {
            return res.status(401).json({message: "login name or password is not valid"});
        }

        const token = jwt.sign(
            {
                _id: userLogin._id,
                login_name: userLogin.login_name
            },
            process.env.JWT_SECRET,
            {
                expiresIn: process.env.JWT_EXPIRES_IN || "1h",
            }
        );

        return res.status(200).json(
            {
                _id: userLogin._id,
                login_name: userLogin.login_name,
                first_name: userLogin.first_name,
                last_name: userLogin.last_name,
                token: token
            }
        )
    } catch (err) {
        res.status(500).json({message: "error: " + err});
    }
})

router.post('/logout', authMiddleware, async (req, res) => {
    return res.status(200).json({message: "logout successful"});
});

router.post('/register', async (req, res) => {
    try {
        const {first_name, last_name, login_name, password, location, description, occupation} = req.body;
        const check = await User.findOne({login_name});
        if(check) {
            return res.status(400).json({message: "Login name đã được sử dụng"});
        }

        const hashPassword = await bcrypt.hash(password, 10);

        const newUser = new User({
            first_name: first_name,
            last_name: last_name,
            login_name: login_name,
            password: hashPassword,
            location: location,
            description: description,
            occupation: occupation
        });

        await newUser.save();
        return res.status(200).json({message: "Tạo user thành công", user: newUser});
    } catch(err) {
        return res.status(400).json({message: "error: " + err});
    }
})

module.exports = router;