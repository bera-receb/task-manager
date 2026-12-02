const express =require('express');
const router = express.Router();
const taskController = require('../controllers/taskController');
const authMiddleware = require('../middleware/authMiddleware');

// حماية جميع المسارات
router.use(authMiddleware);
// 

router.get('/project/:projectId', taskController.getTasksByProject);
router.post('/project/:projectId', taskController.createTask);

// مسارات التعديل والحذف لمهمة محددة
router.put('/:id', taskController.updateTask);
router.delete('/:id', taskController.deleteTask);

module.exports = router;
