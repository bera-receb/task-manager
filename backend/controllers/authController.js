const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');


exports.register = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                errorCode: 'MISSING_FIELDS',
                message: 'All fields are required'
            });
        }

        const [existingUsers] = await db.query(
            'SELECT id FROM users WHERE email = ?',
            [email]
        );

        if (existingUsers.length > 0) {
            return res.status(409).json({
                success: false,
                errorCode: 'EMAIL_EXISTS',
                message: 'Email is already registered'
            });
        }

        // Salt round =10
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // ادخال مستخدم جديد في الجدول users

        const [result] = await db.query(
            'INSERT INTO users (name, email,password) VALUES (?,?,?)',
            [name, email, hashedPassword]
        );
        // Token للمستخدم الجديد ليدخل مباشر
        const token = jwt.sign(
            { id: result.insertId, email },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );
        res.status(201).json({
            success: true,
            message: 'User registered successfully',
            token,
            user: {
                id: result.insertId,
                name,
                email
            }
        });

    }

    catch (error) {
        console.error('Register Error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

//2 login تسجيل الدخول
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                errorCode: 'MISSING_FIELDS',
                message: 'Invalid email or password'
            });
        }
        // البحث عن المستخدم عبر البريد الإلكتروني
        const [users] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
        if (users.length === 0) {
            return res.status(401).json({
                success: false,
                errorCode: 'INVALID_CREDENTIALS',
                message: 'Invalid email or password'
            });
        }

        const user = users[0];

        // مقارنة كلمة المرور المدخلة مع المشفرة في قاعدة البيانات
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({
                success: false,
                errorCode: 'INVALID_CREDENTIALS',
                message: 'Invalid email or password'
            });
        }
        // إنشاء Token صالح لمدة 7 أيام

const token = jwt.sign(
    {id: user.id , email:user.email},
    process.env.JWT_SECRET,
    {expiresIn:'7d'}
);
res.status(200).json({
            success: true,
            message: 'Login successful',
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email
            }
        });
    }

    catch (error) {
        console.error('Login Error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};