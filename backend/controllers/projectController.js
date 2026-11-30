const db = require('../config/db');

// 1. جلب جميع مشاريع المستخدم الحالي (مع عدد المهام لكل مشروع - استعلام SQL احترافي!)

exports.getAllProjects = async (req, res) => {
    try {
        const userId = req.user.id;
        const query = `
        SELECT p.*,
        COUNT(t.id) AS total_tasks,
        COALESCE(SUM(CASE WHEN t.status = 'done' THEN 1 ELSE 0 END), 0)AS completed_tasks
        FROM projects p LEFT JOIN tasks t ON p.id= t.project_id
        WHERE p.user_id= ?
        GROUP BY p.id ORDER BY p.created_at DESC`;
        const [projects] = await db.query(query, [userId]);
        res.status(200).json({
            success: true,
            projects
        });
    } catch (error) {
        console.error('Get Projectd Error', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// 2انشاء مشروع جديد 
exports.createProject = async (req, res) => {
    try {
        const { title, description } = req.body;
        const userId = req.user.id;
        if (!title || title.trim() === '') {
            return res.status(400).json({
                success: false,
                errorCode: 'TITLE_REQUIRED',
                message: 'Project title is required'
            });
        }
        const [result] = await db.query(
            'INSERT INTO projects (user_id, title, description) VALUES (?, ?, ?)',
            [userId, title.trim(), description || null]
        );
        res.status(201).json({
            success: true,
            message: 'Project created successfully',
            project: {
                id: result.insertId,
                user_id: userId,
                title: title.trim(),
                description: description || null,
                total_tasks: 0,
                completed_tasks: 0
            }
        });
    }

    catch (error) {
        console.error('Create Project Error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// 3. تعديل مشروع
exports.updateProject = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, description } = req.body;
        const userID = req.user.id;

        if (!title || title.trim() === '') {
            return res.status(400).json({
                success: false,
                errorCode: 'TITLE_REQUIRED',
                message: 'Project title is required'
            });

        }
        // نتحقق في نفس الاستعلام أن المشروع موجود AND يخص هذا المستخدم
        const [result] = await db.query(
            'UPDATE projects SET title =?, description = ? WHERE id = ? AND user_id = ?',
            [title.trim(), description || null, id, userID]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                errorCode: 'PROJECT_NOT_FOUND',
                message: 'Project not found or unauthorized'
            });
        }
        res.status(200).json({
            success: true,
            message: 'Project updated successfully'
        });
    } catch (error) {
        console.error('Update Project Error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }


};
// 4. حذف مشروع
exports.deleteProject = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;

        const [result] = await db.query(
            'DELETE FROM projects WHERE id = ? AND user_id = ?',
            [id, userId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ 
                success: false, 
                errorCode: 'PROJECT_NOT_FOUND',
                message: 'Project not found or unauthorized' 
            });
        }

        res.status(200).json({
            success: true,
            message: 'Project deleted successfully'
        });
    } catch (error) {
        console.error('Delete Project Error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};