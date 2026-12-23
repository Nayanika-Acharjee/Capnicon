import Workspace from "../models/workspace.js";
import WorkspaceMember from "../models/workspaceMember.model.js";
import Project from "../models/project.js";
import Task from "../models/task.js";
import activityLogService from "./activityLog.service.js";
import ApiError from "../utils/ApiError.js";

const getWorkspaceDashboard = async (
    workspaceId,
    userId
) => {

    // Check workspace
    const workspace =
        await Workspace.findById(workspaceId);

    if (!workspace) {
        throw new ApiError(
            404,
            "Workspace not found"
        );
    }

    // Check access
    const isOwner =
        workspace.owner.toString() ===
        userId.toString();

    const member =
        await WorkspaceMember.findOne({
            workspace: workspaceId,
            user: userId,
        });

    if (!isOwner && !member) {
        throw new ApiError(
            403,
            "You are not a member of this workspace"
        );
    }

    // Projects
    const projects =
        await Project.find({
            workspace: workspaceId,
            isArchived: false,
        });

    const projectIds =
        projects.map(
            (project) => project._id
        );

    // Tasks
    const tasks =
        await Task.find({
            project: {
                $in: projectIds,
            },
        });

    // Task statistics
    const totalTasks = tasks.length;

    const completed =
        tasks.filter(
            (task) =>
                task.status === "completed"
        ).length;

    const todo =
        tasks.filter(
            (task) =>
                task.status === "todo"
        ).length;

    const inProgress =
        tasks.filter(
            (task) =>
                task.status === "in-progress"
        ).length;

    const archived =
        tasks.filter(
            (task) =>
                task.isArchived === true
        ).length;

    // Members
    const members =
        await WorkspaceMember.countDocuments({
            workspace: workspaceId,
        });

    // Recent tasks
    const recentTasks =
        await Task.find({
            project: {
                $in: projectIds,
            },
            isArchived: false,
        })
            .populate(
                "assignees",
                "name email avatar"
            )
            .sort({
                createdAt: -1,
            })
            .limit(5);

    // Recent activity
    const recentActivity =
        await activityLogService.getWorkspaceLogs(
            workspaceId,
            userId
        
        );

    return {
        workspace: {
            _id: workspace._id,
            title: workspace.title,
            icon: workspace.icon,
            color: workspace.color,
        },

        stats: {
            projects: projects.length,
            tasks: totalTasks,
            completed,
            todo,
            inProgress,
            archived,
            members,
        },

        recentTasks,

        recentActivity,
    };
};

export default {
    getWorkspaceDashboard,
};