import express from "express";
import {
    getTeacherDashboardState,
    acceptRequest,
    getRequests,
    rejectRequest,
   
    addFeedback,
    markComplete,
    getAssignedStudents,
    downloadFile,
    getFiles
} from "../controller/teacherController.js";

import {
  isAuthenticated,
  isAuthorized,
} from "../middlewares/authMiddleware.js";



const router = express.Router();

router.get(
  "/fetch-dashboard-stats",
  isAuthenticated,
  isAuthorized("Teacher"),
  getTeacherDashboardState
);

router.get(
  "/requests",
  isAuthenticated,
  isAuthorized("Teacher"),
  getRequests
);

router.put(
  "/requests/:requestId/accept",
  isAuthenticated,
  isAuthorized("Teacher"),
  acceptRequest
);

router.put(
  "/requests/:requestId/reject",
  isAuthenticated,
  isAuthorized("Teacher"),
  rejectRequest
);

router.post(
  "/feedback/:projectId",
  isAuthenticated,
  isAuthorized("Teacher"),
  addFeedback
);

router.post(
  "/mark-complete/:projectId",
  isAuthenticated,
  isAuthorized("Teacher"),
  markComplete
);

router.get(
  "/assigned-students",
  isAuthenticated,
  isAuthorized("Teacher"),
  getAssignedStudents
);

router.get(
  "/download/:projectId/:fileId",
  isAuthenticated,
  isAuthorized("Teacher"),
  downloadFile
);

router.get(
  "/files",
  isAuthenticated,
  isAuthorized("Teacher"),
  getFiles
);








export default router;
