import { Project } from '../models/Project.js';
import { HttpError } from '../utils/httpError.js';

export async function getProjectForUser(projectId, userId) {
  const project = await Project.findById(projectId);

  if (!project) {
    throw new HttpError(404, 'Project not found');
  }

  const membership = project.members.find((member) => member.user.toString() === userId.toString());

  if (!membership) {
    throw new HttpError(403, 'You do not have access to this project');
  }

  return { project, membership };
}

export function requireProjectAdmin(project, userId) {
  const membership = project.members.find((member) => member.user.toString() === userId.toString());

  if (!membership || membership.role !== 'admin') {
    throw new HttpError(403, 'Project admin access required');
  }

  return membership;
}

export function isProjectMember(project, userId) {
  return project.members.some((member) => member.user.toString() === userId.toString());
}
