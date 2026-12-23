import express from "express";
import verifyJWT from "../middlewares/auth.middleware.js";

import {
    inviteMember,
    acceptInvitation,
    getWorkspaceMembers,
    updateMemberRole,
    removeMember,
    rejectInvitation,
} from "../controllers/workspaceMember.controller.js";

const router = express.Router();

router.use(verifyJWT);

router.post(
    "/:workspaceId/invite",
    inviteMember
);
router.post(
    "/invitations/:invitationId/accept",
    acceptInvitation
);
router.get(
    "/:workspaceId",
    getWorkspaceMembers
);
router.patch(
    "/:memberId/role",
    verifyJWT,
    updateMemberRole
);
router.delete(
    "/:memberId",
    verifyJWT,
    removeMember
);
router.patch(
    "/invitations/:invitationId/reject",
    verifyJWT,
    rejectInvitation
);
export default router;