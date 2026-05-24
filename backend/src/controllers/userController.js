const User = require('../models/User');
const StudyGroup = require('../models/StudyGroup');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

// Register user
const register = async (req, res) => {
    try {
        const { username, email, password, fullName, preferredMode } = req.body;

        // Validation
        if (!email || !password || !username) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        // Check if user exists
        const existingUser = await User.findByEmail(email);
        if (existingUser) {
            return res.status(400).json({ error: 'Email already registered' });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Check if we want to make the first user an admin automatically for easier testing
        const pool = require('../db');
        const countRes = await pool.query('SELECT COUNT(*) FROM users');
        const isFirstUser = parseInt(countRes.rows[0].count, 10) === 0;

        // Create user
        const user = await User.create({
            username,
            email,
            password: hashedPassword,
            full_name: fullName,
            preferred_mode: preferredMode || 'hybrid',
            profile_picture_url: req.body.profilePictureUrl || null,
            is_admin: isFirstUser // Make the very first registered user an Admin!
        });

        res.status(201).json({
            message: 'User registered successfully',
            user: {
                id: user.id,
                username: user.username,
                email: user.email,
                fullName: user.full_name,
                isAdmin: user.is_admin
            }
        });
    } catch (error) {
        console.error('Register error:', error);
        res.status(500).json({ error: 'Error registering user' });
    }
};

// Login user
const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ error: 'Email and password required' });
        }

        const user = await User.findByEmail(email);
        if (!user) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const passwordMatch = await bcrypt.compare(password, user.password);
        if (!passwordMatch) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const token = jwt.sign(
            { userId: user.id, email: user.email },
            process.env.JWT_SECRET || 'your_secret_key',
            { expiresIn: process.env.JWT_EXPIRY || '7d' }
        );

        res.json({
            message: 'Login successful',
            token,
            user: {
                id: user.id,
                username: user.username,
                email: user.email,
                fullName: user.full_name,
                profilePictureUrl: user.profile_picture_url,
                isAdmin: user.is_admin
            }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Error logging in' });
    }
};

// Get user profile
const getProfile = async (req, res) => {
    try {
        const userId = req.userId;
        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        const skills = await User.getSkills(userId);

        res.json({
            user: {
                ...user,
                skills
            }
        });
    } catch (error) {
        console.error('Get profile error:', error);
        res.status(500).json({ error: 'Error fetching profile' });
    }
};

// Update user profile
const updateProfile = async (req, res) => {
    try {
        const userId = req.userId;
        const { fullName, bio, preferredMode, profilePictureUrl } = req.body;

        const user = await User.update(userId, {
            full_name: fullName,
            bio,
            preferred_mode: preferredMode,
            profile_picture_url: profilePictureUrl
        });

        res.json({
            message: 'Profile updated successfully',
            user: {
                id: user.id,
                username: user.username,
                email: user.email,
                fullName: user.full_name,
                bio: user.bio,
                preferredMode: user.preferred_mode,
                profilePictureUrl: user.profile_picture_url,
                isAdmin: user.is_admin
            }
        });
    } catch (error) {
        console.error('Update profile error:', error);
        res.status(500).json({ error: 'Error updating profile' });
    }
};

// Add user skill
const addSkill = async (req, res) => {
    try {
        const userId = req.userId;
        const { skillName, proficiency } = req.body;

        if (!skillName || !proficiency) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        const skill = await User.addSkill(userId, skillName, proficiency);

        res.status(201).json({
            message: 'Skill added successfully',
            skill
        });
    } catch (error) {
        console.error('Add skill error:', error);
        res.status(500).json({ error: 'Error adding skill' });
    }
};

// Get user skills
const getSkills = async (req, res) => {
    try {
        const userId = req.userId;
        const skills = await User.getSkills(userId);

        res.json({ skills });
    } catch (error) {
        console.error('Get skills error:', error);
        res.status(500).json({ error: 'Error fetching skills' });
    }
};

// Delete user skill
const deleteSkill = async (req, res) => {
    try {
        const userId = req.userId;
        const { skillId } = req.params;
        await User.removeSkill(userId, skillId);
        res.json({ message: 'Skill deleted successfully' });
    } catch (error) {
        console.error('Delete skill error:', error);
        res.status(500).json({ error: 'Error deleting skill' });
    }
};

// --- Extended Features: Search Students ---
const listUsers = async (req, res) => {
    try {
        const userId = req.userId;
        const { q = '' } = req.query;
        const users = await User.searchUsers(userId, q);
        
        // Retrieve skills for each matched user to allow quality matchmaking
        const usersWithSkills = await Promise.all(users.map(async (u) => {
            const skills = await User.getSkills(u.id);
            return {
                ...u,
                skills
            };
        }));
        
        res.json({ users: usersWithSkills });
    } catch (error) {
        console.error('List users error:', error);
        res.status(500).json({ error: 'Error searching students' });
    }
};

// --- Extended Features: Direct Messages ---
const getConversations = async (req, res) => {
    try {
        const userId = req.userId;
        const conversations = await User.getConversations(userId);
        res.json({ conversations });
    } catch (error) {
        console.error('Get conversations error:', error);
        res.status(500).json({ error: 'Error fetching conversations' });
    }
};

const getDMs = async (req, res) => {
    try {
        const userId = req.userId;
        const { otherUserId } = req.params;
        const messages = await User.getDMs(userId, otherUserId);
        res.json({ messages });
    } catch (error) {
        console.error('Get DMs error:', error);
        res.status(500).json({ error: 'Error fetching direct messages' });
    }
};

const sendDM = async (req, res) => {
    try {
        const senderId = req.userId;
        const { receiverId, content } = req.body;
        
        if (!receiverId || !content) {
            return res.status(400).json({ error: 'Missing required fields' });
        }
        
        const message = await User.sendDM(senderId, receiverId, content);
        res.status(201).json({ message });
    } catch (error) {
        console.error('Send DM error:', error);
        res.status(500).json({ error: 'Error sending direct message' });
    }
};

// --- Extended Features: Controller / Admin Side Panel ---
const getAdminStats = async (req, res) => {
    try {
        const userId = req.userId;
        const user = await User.findById(userId);
        if (!user || !user.is_admin) {
            return res.status(403).json({ error: 'Unauthorized admin access' });
        }
        const stats = await User.getStats();
        res.json({ stats });
    } catch (error) {
        console.error('Get admin stats error:', error);
        res.status(500).json({ error: 'Error fetching administrator stats' });
    }
};

const getAdminUsers = async (req, res) => {
    try {
        const userId = req.userId;
        const user = await User.findById(userId);
        if (!user || !user.is_admin) {
            return res.status(403).json({ error: 'Unauthorized admin access' });
        }
        const users = await User.getAllUsers();
        res.json({ users });
    } catch (error) {
        console.error('Get admin users error:', error);
        res.status(500).json({ error: 'Error fetching user accounts list' });
    }
};

const getAdminGroups = async (req, res) => {
    try {
        const userId = req.userId;
        const user = await User.findById(userId);
        if (!user || !user.is_admin) {
            return res.status(403).json({ error: 'Unauthorized admin access' });
        }
        const groups = await StudyGroup.getAll();
        res.json({ groups });
    } catch (error) {
        console.error('Get admin groups error:', error);
        res.status(500).json({ error: 'Error fetching study groups list' });
    }
};

const adminDeleteGroup = async (req, res) => {
    try {
        const userId = req.userId;
        const user = await User.findById(userId);
        if (!user || !user.is_admin) {
            return res.status(403).json({ error: 'Unauthorized admin access' });
        }
        const { groupId } = req.params;
        const pool = require('../db');
        
        // Delete cascading references first to prevent foreign key violations
        await pool.query('DELETE FROM group_members WHERE group_id = $1', [groupId]);
        await pool.query('DELETE FROM messages WHERE group_id = $1', [groupId]);
        await pool.query('DELETE FROM notes WHERE group_id = $1', [groupId]);
        await pool.query('DELETE FROM milestones WHERE group_id = $1', [groupId]);
        await pool.query('DELETE FROM reminders WHERE group_id = $1', [groupId]);
        
        await StudyGroup.delete(groupId);
        res.json({ message: 'Study group deleted successfully by admin' });
    } catch (error) {
        console.error('Admin delete group error:', error);
        res.status(500).json({ error: 'Error deleting study group' });
    }
};

const adminDeleteUser = async (req, res) => {
    try {
        const userId = req.userId;
        const user = await User.findById(userId);
        if (!user || !user.is_admin) {
            return res.status(403).json({ error: 'Unauthorized admin access' });
        }
        const { userId: targetId } = req.params;
        
        // Prevent deleting oneself
        if (parseInt(targetId, 10) === parseInt(userId, 10)) {
            return res.status(400).json({ error: 'Cannot delete your own admin account' });
        }
        
        await User.deleteUser(targetId);
        res.json({ message: 'User account deleted successfully by admin' });
    } catch (error) {
        console.error('Admin delete user error:', error);
        res.status(500).json({ error: 'Error deleting user account' });
    }
};

const adminToggleAdmin = async (req, res) => {
    try {
        const userId = req.userId;
        const user = await User.findById(userId);
        if (!user || !user.is_admin) {
            return res.status(403).json({ error: 'Unauthorized admin access' });
        }
        const { userId: targetId } = req.params;
        
        // Prevent toggling oneself
        if (parseInt(targetId, 10) === parseInt(userId, 10)) {
            return res.status(400).json({ error: 'Cannot remove admin privilege from yourself' });
        }
        
        const updated = await User.toggleAdmin(targetId);
        res.json({ message: 'User admin status updated successfully', user: updated });
    } catch (error) {
        console.error('Admin toggle status error:', error);
        res.status(500).json({ error: 'Error toggling administrator privileges' });
    }
};

// --- Extended Features: Schedules ---
const getSchedules = async (req, res) => {
    try {
        const userId = req.userId;
        const schedules = await User.getSchedules(userId);
        res.json({ schedules });
    } catch (error) {
        console.error('Get schedules error:', error);
        res.status(500).json({ error: 'Error fetching study schedules' });
    }
};

const addSchedule = async (req, res) => {
    try {
        const userId = req.userId;
        const { dayOfWeek, startTime, endTime } = req.body;
        
        if (!dayOfWeek || !startTime || !endTime) {
            return res.status(400).json({ error: 'Missing required fields' });
        }
        
        const schedule = await User.addSchedule(userId, dayOfWeek, startTime, endTime);
        res.status(201).json({ message: 'Schedule added successfully', schedule });
    } catch (error) {
        console.error('Add schedule error:', error);
        res.status(500).json({ error: 'Error adding study schedule' });
    }
};

const deleteSchedule = async (req, res) => {
    try {
        const userId = req.userId;
        const { scheduleId } = req.params;
        await User.deleteSchedule(userId, scheduleId);
        res.json({ message: 'Schedule deleted successfully' });
    } catch (error) {
        console.error('Delete schedule error:', error);
        res.status(500).json({ error: 'Error deleting study schedule' });
    }
};

module.exports = {
    register,
    login,
    getProfile,
    updateProfile,
    addSkill,
    getSkills,
    deleteSkill,
    listUsers,
    getConversations,
    getDMs,
    sendDM,
    getAdminStats,
    getAdminUsers,
    getAdminGroups,
    adminDeleteGroup,
    adminDeleteUser,
    adminToggleAdmin,
    getSchedules,
    addSchedule,
    deleteSchedule
};
