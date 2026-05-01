const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const { Task, User, Project, ProjectMember } = require('../models');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const { Op } = require('sequelize');

// Dashboard stats
router.get('/dashboard/stats', auth, async (req, res) => {
  try {
    let where = {};
    if (req.user.role !== 'admin') where.assigneeId = req.user.id;

    const totalTasks = await Task.count({ where });
    const todoTasks = await Task.count({ where: { ...where, status: 'todo' } });
    const inProgressTasks = await Task.count({ where: { ...where, status: 'in-progress' } });
    const doneTasks = await Task.count({ where: { ...where, status: 'done' } });
    const overdueTasks = await Task.count({
      where: { ...where, status: { [Op.ne]: 'done' }, dueDate: { [Op.lt]: new Date().toISOString().split('T')[0] } }
    });

    const recentTasks = await Task.findAll({
      where, include: [
        { model: User, as: 'assignee', attributes: ['id', 'name', 'email'] },
        { model: Project, as: 'project', attributes: ['id', 'name'] }
      ],
      order: [['createdAt', 'DESC']], limit: 5
    });

    let pWhere = {};
    if (req.user.role !== 'admin') {
      const mp = await ProjectMember.findAll({ where: { UserId: req.user.id }, attributes: ['ProjectId'] });
      pWhere.id = { [Op.in]: mp.map(p => p.ProjectId) };
    }
    const totalProjects = await Project.count({ where: pWhere });
    const activeProjects = await Project.count({ where: { ...pWhere, status: 'active' } });

    res.json({ totalTasks, todoTasks, inProgressTasks, doneTasks, overdueTasks, totalProjects, activeProjects, recentTasks });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all tasks
router.get('/', auth, async (req, res) => {
  try {
    const { status, priority, projectId, assigneeId } = req.query;
    let where = {};
    if (req.user.role !== 'admin') {
      const mp = await ProjectMember.findAll({ where: { UserId: req.user.id }, attributes: ['ProjectId'] });
      where[Op.or] = [{ assigneeId: req.user.id }, { projectId: { [Op.in]: mp.map(p => p.ProjectId) } }];
    }
    if (status) where.status = status;
    if (priority) where.priority = priority;
    if (projectId) where.projectId = projectId;
    if (assigneeId) where.assigneeId = assigneeId;

    const tasks = await Task.findAll({
      where, include: [
        { model: User, as: 'assignee', attributes: ['id', 'name', 'email'] },
        { model: User, as: 'creator', attributes: ['id', 'name'] },
        { model: Project, as: 'project', attributes: ['id', 'name'] }
      ],
      order: [['createdAt', 'DESC']]
    });
    res.json(tasks);
  } catch (error) {
    console.error('Get tasks error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create task
router.post('/', auth, [
  body('title').trim().notEmpty().withMessage('Task title is required'),
  body('projectId').notEmpty().withMessage('Project is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg });

    const { title, description, projectId, assigneeId, priority, dueDate, status } = req.body;
    const project = await Project.findByPk(projectId);
    if (!project) return res.status(404).json({ message: 'Project not found' });

    if (req.user.role !== 'admin') {
      const isMember = await ProjectMember.findOne({ where: { ProjectId: projectId, UserId: req.user.id } });
      if (!isMember) return res.status(403).json({ message: 'You are not a member of this project' });
    }

    const task = await Task.create({
      title, description: description || '', projectId,
      assigneeId: assigneeId || null, createdById: req.user.id,
      priority: priority || 'medium', dueDate: dueDate || null, status: status || 'todo'
    });

    const fullTask = await Task.findByPk(task.id, {
      include: [
        { model: User, as: 'assignee', attributes: ['id', 'name', 'email'] },
        { model: User, as: 'creator', attributes: ['id', 'name'] },
        { model: Project, as: 'project', attributes: ['id', 'name'] }
      ]
    });
    res.status(201).json(fullTask);
  } catch (error) {
    console.error('Create task error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update task
router.put('/:id', auth, async (req, res) => {
  try {
    const task = await Task.findByPk(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });

    if (req.user.role !== 'admin') {
      if (task.assigneeId !== req.user.id && task.createdById !== req.user.id) {
        return res.status(403).json({ message: 'You can only update your own tasks' });
      }
      const allowed = ['status'];
      if (!Object.keys(req.body).every(f => allowed.includes(f))) {
        return res.status(403).json({ message: 'Members can only update task status' });
      }
    }

    const { title, description, status, priority, dueDate, assigneeId, projectId } = req.body;
    if (title) task.title = title;
    if (description !== undefined) task.description = description;
    if (status) task.status = status;
    if (priority) task.priority = priority;
    if (dueDate !== undefined) task.dueDate = dueDate;
    if (assigneeId !== undefined) task.assigneeId = assigneeId;
    if (projectId) task.projectId = projectId;
    await task.save();

    const fullTask = await Task.findByPk(task.id, {
      include: [
        { model: User, as: 'assignee', attributes: ['id', 'name', 'email'] },
        { model: User, as: 'creator', attributes: ['id', 'name'] },
        { model: Project, as: 'project', attributes: ['id', 'name'] }
      ]
    });
    res.json(fullTask);
  } catch (error) {
    console.error('Update task error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get single task
router.get('/:id', auth, async (req, res) => {
  try {
    const task = await Task.findByPk(req.params.id, {
      include: [
        { model: User, as: 'assignee', attributes: ['id', 'name', 'email'] },
        { model: User, as: 'creator', attributes: ['id', 'name', 'email'] },
        { model: Project, as: 'project', attributes: ['id', 'name'] }
      ]
    });
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json(task);
  } catch (error) {
    console.error('Get task error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete task (admin only)
router.delete('/:id', auth, roleCheck('admin'), async (req, res) => {
  try {
    const task = await Task.findByPk(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });
    await task.destroy();
    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    console.error('Delete task error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
