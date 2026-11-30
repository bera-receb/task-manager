const express = require('express');
const router = express.Router();
const projectController = require('../controllers/projectController');
const authMiddleware = require('../middleware/authMiddleware');

// تطبيق الحماية على جميع مسارات المشاريع دفعة واحدة
router.use(authMiddleware);

// GET /api/projects
router.get('/', projectController.getAllProjects);

// POST /api/projects
router.post('/', projectController.createProject);

// PUT /api/projects/:id
router.put('/:id', projectController.updateProject);

// DELETE /api/projects/:id
router.delete('/:id', projectController.deleteProject);

module.exports = router;