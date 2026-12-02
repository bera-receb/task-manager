const db = require('../config/db');
// 1

exports.getTasksByProject = async (req, res) => {
    try {
        const { projectId } = req.params;
        const { status, priority, search } = req.query;
        const userId = req.user.id;

        // التحقق أولاً من ملكية المشروع
        const [projects] = await db.query(
            'SELECT id, title, description FROM projects WHERE id = ? AND user_id = ?',
            [projectId, userId]
        );

        if (projects.length === 0) {
            return res.status(404).json({
                success: false,
                errorCode: 'PROJECT_NOT_FOUND',
                message: 'Project not found or unauthorized'
            });
        }
        // بناء استعلام ديناميكي لدعم البحث والفلترة في الواجهة لاحقاً
        let query = 'SELECT * FROM tasks WHERE project_id = ?';
        const queryParams = [projectId];

        if (status && ['todo', 'in_progress', 'done'].includes(status)) {
            query += 'AND status = ?';
            queryParams.push(status);
        }
        if (priority && ['low', 'medium', 'high'].includes(priority)) {
            query += ' AND priority = ?';
            queryParams.push(priority);
        }

        if (search && search.trim() !== '') {
            query += ' AND title LIKE ?';
            queryParams.push(`%${search.trim()}%`);
        }

        query += ' ORDER BY created_at DESC';

        const [tasks] = await db.query(query, queryParams);
        res.status(200).json({
            success: true,
            project: projects[0], tasks
        });
    } catch (error) {
        console.error('Get Tasks Error:', error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
};

// 2. إضافة مهمة جديدة لمشروع
exports.createTask = async (req, res) => {
    try {
        const { projectId } = req.params;
        const { title, status, priority, due_date } = req.body;
        const userId = req.user.id;

        if (!title || title.trim() === '') {
            return res.status(400).json({
                success: false,
                errorCode: 'TITLE_REQUIRED',
                message: 'Task title is required'
            });
        }

        // التحقق من ملكية المشروع
        const [projects] = await db.query(
            'SELECT id FROM projects WHERE id = ? AND user_id = ?',
            [projectId, userId]
        );
        if (projects.length === 0) {
            return res.status(404).json({
                success: false,
                errorCode: 'PROJECT_NOT_FOUND',
                message: 'Project not found or unauthorized'
            });
        }

        const taskStatus = ['todo', 'in_progress', 'done'].includes(status) ? status : 'todo';
        const taskPriority = ['low', 'medium', 'high'].includes(priority) ? priority : 'medium';

        const [result] = await db.query(
            'INSERT INTO tasks (project_id, title, status, priority, due_date) VALUES (?, ?, ?, ?, ?)',
            [projectId, title.trim(), taskStatus, taskPriority, due_date || null]
        );
        res.status(201).json({
            success: true,
            message: 'Task created successfully',
            task: {
                id: result.insertId,
                project_id: Number(projectId),
                title: title.trim(),
                status: taskStatus,
                priority: taskPriority,
                due_date: due_date || null
            }
        });

    } catch (error) {
        console.error('Create Task Error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};
// 3. تحديث مهمة (العنوان، الحالة، الأولوية، أو التاريخ)
exports.updateTask = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, status, priority, due_date } = req.body;
        const userId = req.user.id;

        // التحقق عبر JOIN أن المهمة تابعة لمشروع يملكه هذا المستخدم
        const [existing] = await db.query(
            `SELECT t.* FROM tasks t 
             INNER JOIN projects p ON t.project_id = p.id 
             WHERE t.id = ? AND p.user_id = ?`,
            [id, userId]
        );

        if (existing.length === 0) {
            return res.status(404).json({ 
                success: false, 
                errorCode: 'TASK_NOT_FOUND',
                message: 'Task not found or unauthorized' 
            });
        }

        const currentTask = existing[0];

        // السماح بالتحديث الجزئي (مثلاً عند سحب البطاقة لتغيير الحالة فقط)
        const updatedTitle = title !== undefined ? title.trim() : currentTask.title;
        const updatedStatus = ['todo', 'in_progress', 'done'].includes(status) ? status : currentTask.status;
        const updatedPriority = ['low', 'medium', 'high'].includes(priority) ? priority : currentTask.priority;
        const updatedDueDate = due_date !== undefined ? (due_date || null) : currentTask.due_date;

        if (!updatedTitle) {
            return res.status(400).json({ 
                success: false, 
                errorCode: 'TITLE_REQUIRED',
                message: 'Task title cannot be empty' 
            });
        }

        await db.query(
            'UPDATE tasks SET title = ?, status = ?, priority = ?, due_date = ? WHERE id = ?',
            [updatedTitle, updatedStatus, updatedPriority, updatedDueDate, id]
        );

        res.status(200).json({
            success: true,
            message: 'Task updated successfully',
            task: {
                id: Number(id),
                project_id: currentTask.project_id,
                title: updatedTitle,
                status: updatedStatus,
                priority: updatedPriority,
                due_date: updatedDueDate
            }
        });
    } catch (error) {
        console.error('Update Task Error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// 4. حذف مهمة
exports.deleteTask = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;

        const [result] = await db.query(
            `DELETE t FROM tasks t 
             INNER JOIN projects p ON t.project_id = p.id 
             WHERE t.id = ? AND p.user_id = ?`,
            [id, userId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ 
                success: false, 
                errorCode: 'TASK_NOT_FOUND',
                message: 'Task not found or unauthorized' 
            });
        }

        res.status(200).json({
            success: true,
            message: 'Task deleted successfully'
        });
    } catch (error) {
        console.error('Delete Task Error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};