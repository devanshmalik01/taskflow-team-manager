const User = require('./User');
const Project = require('./Project');
const Task = require('./Task');
const ProjectMember = require('./ProjectMember');

// --- Associations ---

// User owns many Projects
User.hasMany(Project, { foreignKey: 'ownerId', as: 'ownedProjects' });
Project.belongsTo(User, { foreignKey: 'ownerId', as: 'owner' });

// Project has many Members (many-to-many via ProjectMember)
Project.belongsToMany(User, { through: ProjectMember, as: 'members', foreignKey: 'ProjectId' });
User.belongsToMany(Project, { through: ProjectMember, as: 'memberProjects', foreignKey: 'UserId' });

// Project has many Tasks
Project.hasMany(Task, { foreignKey: 'projectId', as: 'tasks' });
Task.belongsTo(Project, { foreignKey: 'projectId', as: 'project' });

// User can be assigned Tasks
User.hasMany(Task, { foreignKey: 'assigneeId', as: 'assignedTasks' });
Task.belongsTo(User, { foreignKey: 'assigneeId', as: 'assignee' });

// User creates Tasks
User.hasMany(Task, { foreignKey: 'createdById', as: 'createdTasks' });
Task.belongsTo(User, { foreignKey: 'createdById', as: 'creator' });

module.exports = { User, Project, Task, ProjectMember };
