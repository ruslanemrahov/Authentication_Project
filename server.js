const express = require("express");
const bcrypt = require("bcrypt");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const { body, validationResult } = require("express-validator");

const app = express();
const PORT = 5000;

app.use(helmet());
app.use(express.json({ limit: '10kb' }));

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: "Too many requests from this IP, please try again later."
});
app.use(limiter);

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: "Too many login attempts, please try again after 15 minutes."
});

const users = [];

const validateUserRegistration = [
  body('name')
    .trim()
    .isLength({ min: 3, max: 30 })
    .withMessage('Username must be between 3-30 characters')
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('Username can only contain letters, numbers and underscores'),
  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
    .withMessage('Password must contain at least one uppercase letter, one lowercase letter, one number and one special character')
];

const validateUserLogin = [
  body('name').trim().notEmpty().withMessage('Username is required'),
  body('password').notEmpty().withMessage('Password is required')
];

app.get("/users", (req, res) => {
  const safeUsers = users.map(user => ({ name: user.name }));
  res.json(safeUsers);
});

app.post("/user", validateUserRegistration, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        success: false,
        errors: errors.array().map(err => err.msg)
      });
    }

    const { name, password } = req.body;

    const existingUser = users.find(user => user.name.toLowerCase() === name.toLowerCase());
    if (existingUser) {
      return res.status(409).json({ 
        success: false,
        message: "Username already exists" 
      });
    }

    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = { 
      name: name, 
      password: hashedPassword,
      createdAt: new Date().toISOString()
    };
    
    users.push(user);

    console.log(`New user created: ${name}`);
    
    res.status(201).json({ 
      success: true,
      message: "User successfully created!",
      user: { name: user.name }
    });

  } catch (error) {
    console.error("User creation error:", error.message);
    res.status(500).json({ 
      success: false,
      message: "Server error occurred" 
    });
  }
});

app.post("/users/login", loginLimiter, validateUserLogin, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        success: false,
        errors: errors.array().map(err => err.msg)
      });
    }

    const { name, password } = req.body;

    const user = users.find(u => u.name.toLowerCase() === name.toLowerCase());
    
    if (!user) {
      await bcrypt.hash(password, 12);
      return res.status(401).json({ 
        success: false,
        message: "Invalid username or password" 
      });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    
    if (isPasswordValid) {
      console.log(`Successful login: ${name}`);
      return res.json({ 
        success: true,
        message: "Successfully logged in",
        user: { name: user.name }
      });
    } else {
      return res.status(401).json({ 
        success: false,
        message: "Invalid username or password" 
      });
    }

  } catch (error) {
    console.error("Login error:", error.message);
    res.status(500).json({ 
      success: false,
      message: "Server error occurred" 
    });
  }
});

app.use((req, res) => {
  res.status(404).json({ 
    success: false,
    message: "Endpoint not found" 
  });
});

app.use((err, req, res, next) => {
  console.error("Unexpected error:", err.stack);
  res.status(500).json({ 
    success: false,
    message: "Server error occurred" 
  });
});

app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}...`);
});