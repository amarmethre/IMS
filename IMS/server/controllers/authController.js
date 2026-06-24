const User = require('../models/User');
const Student = require('../models/Student');
const Faculty = require('../models/Faculty');
const Company = require('../models/Company');
const generateToken = require('../utils/generateToken');

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
  try {
    const { name, email, password, role, ...roleData } = req.body;

    const userExists = await User.findOne({ email });

    if (userExists) {
      return res.status(400).json({ success: false, message: 'User already exists' });
    }

    const user = await User.create({
      name,
      email,
      password,
      role,
    });

    if (user) {
      // Create role-specific profile
      if (role === 'student') {
        await Student.create({
          userId: user._id,
          regNo: roleData.regNo,
          department: roleData.department,
          semester: roleData.semester,
          cgpa: roleData.cgpa,
          skills: roleData.skills || [],
        });
      } else if (role === 'faculty') {
        await Faculty.create({
          userId: user._id,
          department: roleData.department,
          designation: roleData.designation,
        });
      } else if (role === 'company') {
        await Company.create({
          userId: user._id,
          companyName: roleData.companyName,
          industry: roleData.industry,
          location: roleData.location,
          website: roleData.website || '',
        });
      }

      const tokens = generateToken(res, user._id);

      // Save refresh token WITHOUT triggering bcrypt pre-save hook
      await require('../models/User').findByIdAndUpdate(user._id, { refreshToken: tokens.refreshToken });

      res.status(201).json({
        success: true,
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        accessToken: tokens.accessToken,
      });
    } else {
      res.status(400).json({ success: false, message: 'Invalid user data' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password');

    if (user && (await user.matchPassword(password))) {
      const tokens = generateToken(res, user._id);

      // Save refresh token WITHOUT triggering bcrypt pre-save hook
      await require('../models/User').findByIdAndUpdate(user._id, { refreshToken: tokens.refreshToken });

      res.json({
        success: true,
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        accessToken: tokens.accessToken,
      });
    } else {
      res.status(401).json({ success: false, message: 'Invalid email or password' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Logout user / clear cookie
// @route   POST /api/auth/logout
// @access  Public
const logoutUser = async (req, res) => {
  try {
    res.cookie('jwt', '', {
      httpOnly: true,
      expires: new Date(0),
    });

    // Optionally clear refresh token from user document
    // const refreshToken = req.cookies.jwt;
    // const user = await User.findOne({ refreshToken });
    // if (user) { user.refreshToken = ''; await user.save(); }

    res.status(200).json({ success: true, message: 'Logged out successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Refresh token
// @route   POST /api/auth/refresh
// @access  Public
const refreshToken = async (req, res) => {
  try {
    const refreshToken = req.cookies.jwt;

    if (!refreshToken) {
      return res.status(401).json({ success: false, message: 'Not authorized, no refresh token' });
    }

    const decoded = require('jsonwebtoken').verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    
    const user = await User.findById(decoded.userId);
    
    if (!user || user.refreshToken !== refreshToken) {
       return res.status(401).json({ success: false, message: 'Not authorized, token invalid' });
    }

    const accessToken = require('jsonwebtoken').sign({ userId: user._id }, process.env.JWT_SECRET, {
      expiresIn: '15m',
    });

    res.json({ success: true, accessToken });
  } catch (error) {
    res.status(401).json({ success: false, message: 'Not authorized, token failed' });
  }
};

module.exports = {
  registerUser,
  loginUser,
  logoutUser,
  refreshToken,
};
