const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const User = require('./models/User');

const app = express();

// Middleware
app.use(cors({ origin: ['https://astroflow1.netlify.app/login'] }));
app.use(express.json());

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI )
  .then(() => console.log('✅ MongoDB Connected'))
  .catch(err => {
    console.log('❌ MongoDB Error:', err);
    process.exit(1);
  });

// SIGNUP ROUTE
app.post('/api/signup', async (req, res) => {
  try {
    const { fullName, email } = req.body;
    
    console.log('📝 Signup attempt:', { fullName, email });

    // Validation
    if (!fullName || !email) {
      return res.status(400).json({
        success: false,
        message: 'Full name and email are required'
      });
    }

    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'Email already registered'
      });
    }

    // Create new user with timestamp
    const user = await User.create({
      fullName,
      email,
      createdAt: new Date() 
    });

    console.log('✅ User created:', {
      email: user.email,
      fullName: user.fullName,
      createdAt: user.createdAt
    });

    res.status(201).json({
      success: true,
      message: 'Account created successfully',
      user: {
        fullName: user.fullName,
        email: user.email,
        createdAt: user.createdAt
      }
    });

  } catch (error) {
    console.error('❌ Signup error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during signup'
    });
  }
});

app.get('/', (req, res) => {
  res.send('🚀 Backend is running!');
});


// LOGIN ROUTE
app.post('/api/login', async (req, res) => {
  try {
    const { fullName, email } = req.body;
    
    console.log('🔑 Login attempt:', { fullName, email });

    // Find user
    const user = await User.findOne({ email, fullName });
    
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User not found'
      });
    }

    console.log('✅ Login successful:', {
      email: user.email,
      fullName: user.fullName,
      accountCreated: user.createdAt
    });

    res.json({
      success: true,
      message: 'Login successful',
      user: {
        fullName: user.fullName,
        email: user.email,
        createdAt: user.createdAt
      }
    });

  } catch (error) {
    console.error('❌ Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during login'
    });
  }
});

const PORT = process.env.PORT ;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
