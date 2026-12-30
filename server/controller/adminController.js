import { asyncHandler } from "../middlewares/asyncHandler.js";
import ErrorHandler from "../middlewares/error.js";
import { User } from "../models/user.js";
import { Project } from "../models/project.js";
import { SupervisorRequest } from "../models/supervisorRequest.js";
import * as userServices from "../services/userServices.js";
import * as notificationServices from "../services/notificationServices.js";

import * as projectServices from "../services/projectServices.js";

export const createStudent = asyncHandler(async (req, res, next) => {
  const { name, email, password, department } = req.body;

  if (!name || !email || !password || !department) {
    return next(new ErrorHandler("Please provide all required fields", 400));
  }

  const user = await userServices.createUser({
    name,
    email,
    password,
    department,
    role: "Student",
  });

  res.status(201).json({
    sucess: true,
    message: "Student created successfully",
    data: { user },
  });
});

export const updateStudent = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const updateData = { ...req.body };
  delete updateData.ErrorHandler; // prevent role update

  const user = await userServices.updateUser(id, updateData);
  if (!user) {
    return next(new ErrorHandler("Student  not found", 400));
  }
  res.status(200).json({
    success: true,
    message: "Student updated successfully",
    data: { user },
  });
});

/*
export const deleteStudent = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const user = await userServices.getUserById(id);

  if (!user) {
    return next(new ErrorHandler("Student not found", 404));
  }

  if (user.role !== "Student") {
    return next(new ErrorHandler("User is not a student", 400));
  }

  await userServices.deleteUser(id);
  res.status(200).json({
    success: true,
    message: "Student deleted successfully",
  });
});
*/


export const deleteStudent = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  // 1. Student খুঁজে বের করা
  const user = await userServices.getUserById(id);

  if (!user) {
    return next(new ErrorHandler("Student not found", 404));
  }

  if (user.role !== "Student") {
    return next(new ErrorHandler("User is not a student", 400));
  }

  // 2. Student-এর সব Supervisor Request delete করা
  await SupervisorRequest.deleteMany({ student: id });

  // 3. Student-এর সব Project delete করা
  await Project.deleteMany({ student: id });

  // 4. সবশেষে Student account delete করা
  await userServices.deleteUser(id);

  res.status(200).json({
    success: true,
    message: "Student and all related projects deleted successfully",
  });
});




export const createTeacher = asyncHandler(async (req, res, next) => {
  const { name, email, password, department, maxStudents, experties } =
    req.body;

  if (
    !name ||
    !email ||
    !password ||
    !department ||
    !maxStudents ||
    !experties
  ) {
    return next(new ErrorHandler("Please provide all required fields", 400));
  }

  const user = await userServices.createUser({
    name,
    email,
    password,
    department,
    maxStudents,
    experties: Array.isArray(experties)
      ? experties
      : typeof experties === "string" && experties.trim() !== ""
        ? experties.split(",").map((s) => s.trim())
        : [],
    role: "Teacher",
  });

  res.status(201).json({
    sucess: true,
    message: "Teacher created successfully",
    data: { user },
  });
});

export const updateTeacher = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const updateData = { ...req.body };
  delete updateData.ErrorHandler; // prevent role update

  const user = await userServices.updateUser(id, updateData);
  if (!user) {
    return next(new ErrorHandler("Teacher  not found", 400));
  }
  res.status(200).json({
    success: true,
    message: "Teacher updated successfully",
    data: { user },
  });
});

export const deleteTeacher = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const user = await userServices.getUserById(id);

  if (!user) {
    return next(new ErrorHandler("Teacher not found", 404));
  }

  if (user.role !== "Teacher") {
    return next(new ErrorHandler("User is not a Teacher", 400));
  }

  await userServices.deleteUser(id);
  res.status(200).json({
    success: true,
    message: "Teacher deleted successfully",
  });
});

export const getAllUsers = asyncHandler(async (req, res, next) => {
  const users = await userServices.getAllUsers();

  res.status(200).json({
    success: true,
    message: "Users fetched successfully",
    data: { users },
  });
});

export const getAllProjects = asyncHandler(async (req, res, next) => {
  const projects = await projectServices.getAllProjects();
  res.json({
    success: true,
    message: "Projects fetched successfully",
    data: { projects },
  });
});

export const getDashboardStates = asyncHandler(async (req, res, next) => {
  const [
    totalStudents,
    totalTeachers,
    totalProjects,
    pendingRequests,
    completedProjects,
    pendingProjects,
  ] = await Promise.all([
    User.countDocuments({ role: "Student" }),
    User.countDocuments({ role: "Teacher" }),
    Project.countDocuments(),
    SupervisorRequest.countDocuments({ status: "pending" }),
    Project.countDocuments({ status: "cpmpleted" }),
    Project.countDocuments({ status: "pending" }),
  ]);

  res.status(200).json({
    success: true,
    message: "Admin Dashboard stats fetched",
    data: {
      stats: {
        totalStudents,
        totalTeachers,
        totalProjects,
        pendingRequests,
        completedProjects,
        pendingProjects,
      },
    },
  });
});


// copy from chatgpt

export const assignSupervisor = asyncHandler(async (req, res) => {
  const { studentId, supervisorId } = req.body;

  if (!studentId || !supervisorId) {
    throw new ErrorHandler(
      "Student ID and Supervisor ID are required",
      400
    );
  }

  const project = await Project.findOne({
    student: studentId,
  });

  if (!project) {
    return res.status(404).json({
      success: false,
      message: "Project not found",
    });
  }

  if (project.supervisor) {
    return res.status(400).json({
      success: false,
      message: "Supervisor already assigned",
    });
  }

  if (project.status !== "approved") {
    return res.status(400).json({
      success: false,
      message: "Project is not approved yet",
    });
  }

  const { student, supervisor } =
    await userServices.assignSupervisorDirectly(
      studentId,
      supervisorId
    );

  project.supervisor = supervisor._id;

  await project.save();
  // automatic 
  await projectServices.updateAutomaticProgress(project._id);

  await notificationServices.notifyUser(
    studentId,
    `You have been assigned a supervisor ${supervisor.name}`,
    "approval",
    "/students/status",
    "low"
  );

  await notificationServices.notifyUser(
    supervisorId,
    `The student ${student.name} has been officially assigned to you for FYP supervision`,
    "general",
    "/teachers/status",
    "low"
  );

  res.status(200).json({
    success: true,
    message: "Supervisor assigned successfully",
    data: {
      student,
      supervisor,
    },
  });
});


/*

export const assignSupervisor = asyncHandler(async(req,res,next)=>{
  const {studentId,supervisorId} = req.body;
  if(!studentId || !supervisorId){
    return next(
      new ErrorHandler("student Id and supervisor Id are required",400)
    );
  }
  const project = await Project.findOne({student: studentId});

   if(!project){
    return next(new ErrorHandler("Project not found",404))
  }


  if(project.supervisor !== null){
    return next(new ErrorHandler("Supervisor already assigned",400));
  }

   if(project.status !== "approved"){
    return next(new ErrorHandler("Project not approved yet",400));
  }else if(project.status === "pending" || project.status === "rejected"){
    return next(new ErrorHandler("Project is in pending state or rejected",400))
  }

  const { student, supervisor} = await userServices.assignSupervisorDirectly(
    studentId,
    supervisorId)

    project.supervisor = supervisor;
    await project.save();

    await notificationServices.notifyUser(studentId,`You have been assigned a supervisor ${supervisor.name}`,"approval",
      "/students/status",
      "low"
    );

    await notificationServices.notifyUser(supervisorId,`The student ${student.name} has been officially assigned to you for FYP supervison`,"general",
      "/teachers/status",
      "low"
    );

    res.status(200).json({
      success: true,
      message: "Supervisor assigned",
      data: { student, supervisor},
    })
 
})
*/
   
   
  


/*

export const assignSupervisor = asyncHandler(async(req,res,next)=>{
  const {studentId,supervisorId} = req.body;
  if(!studentId || !supervisorId){
    return next(
      new ErrorHandler("student Id and supervisor Id are required",400)
    );
  }
  const project = await Project.findOne({student: studentId});

   if(!project){
    return next(new ErrorHandler("Project not found",404))
  }


  if(project.supervisor !== null){
    return next(new ErrorHandler("Supervisor already assigned",400));
  }

   if(project.status !== "approved"){
    return next(new ErrorHandler("Project not approved yet",400));
  }else if(project.status === "pending" || project.status === "rejected"){
    return next(new ErrorHandler("Project is in pending state or rejected",400))
  }

  const { student, supervisor} = await userServices.assignSupervisorDirectly(
    studentId,
    supervisorId)

    project.supervisor = supervisor;
    await project.save();

    await notificationServices.notifyUser(studentId,`You have been assigned a supervisor ${supervisor.name}`,"approval",
      "/students/status",
      "low"
    );

    await notificationServices.notifyUser(supervisorId,`The student ${student.name} has been officially assigned to you for FYP supervison`,"general",
      "/teachers/status",
      "low"
    );

    res.status(200).json({
      success: true,
      message: "Supervisor assigned",
      data: { student, supervisor},
    })
 
})

export const assignSupervisor = asyncHandler(async (req, res, next) => {
  const { studentId, supervisorId } = req.body;

  if (!studentId || !supervisorId) {
    return next(
      new ErrorHandler("Student Id and Supervisor Id are required", 400),
    );
  }

  const project = await Project.findOne({ student: studentId });

  if(!project){
    return next(new ErrorHandler("Project not found ", 404))
  }

  
    if (project.supervisor !== null) {
    return next(new ErrorHandler("Supervisor already assigned", 400));
  }

  if (project.status !== "approved") {
    return next(new ErrorHandler("Project not approved yet.", 400));
  } else if (project.status === "pending" || project.status === "rejected") {
    return next(
      new ErrorHandler("Project is in pending state or rejected.", 400),
    );
  }

  const {student, supervisor} = await userServices.assignSupervisorDirectly(
    studentId,
    supervisorId
  )

// project.supervisor = supervisor;
project.supervisor = supervisor._id;
await project.save();

await notificationServices.notifyUser
(studentId, 
`You have been assigned a supervisor ${supervisor.name}`, 
"approval",
"/students/status",
"low"
);

await notificationServices.notifyUser(
supervisorId, 
`The student ${student.name} has been officially assigned to you for FYP supervision.`, 
"general",
"/teacher/status",
"low"
);

res.status(200).json({
    success: true,
    message: "Supervisor assigned successfully",
    data: {student, supervisor},
})
});
*/


export const getProject = asyncHandler(async(req,res,next)=>{
  const {id} = req.params;
  const project = await projectServices.getProjectById(id);

   if(!project){
    return next(new ErrorHandler("Project not found ", 404))
  }


  const user = req.user;
  
    const userRole = (user.role || "").toLowerCase();
    const userId = user._id?.toString() || user.id;
    const hasAccess =
      userRole === "admin" ||
      project.student._id.toString() === userId ||
      (project.supervisor && project.supervisor._id.toString() === userId);
  
    if (!hasAccess) {
      return next(
        new ErrorHandler(
          "Not authorized to fetch project ",
          403,
        ),
      );
    }
return res.status(200).json({
  success: true,
  data: { project }, 
});
})

export const updateProjectStatus = asyncHandler(async(req,res,next) => {
  const {id} = req.params;
  const updatedData = req.body;
  const user = req.user;

   const project = await projectServices.getProjectById(id);

   if(!project){
    return next(new ErrorHandler("Project not found ", 404))
  }


    const userRole = (user.role || "").toLowerCase();
    const userId = user._id?.toString() || user.id;
    const hasAccess =
      userRole === "admin" ||
      project.student._id.toString() === userId ||
      (project.supervisor && project.supervisor._id.toString() === userId);
  
    if (!hasAccess) {
      return next(
        new ErrorHandler(
          "Not authorized to update project status",
          403,
        ),
      );
    }

    const updatedProject = await projectServices.updateProject(id, updatedData);

    return res.status(200).json({
      success: true,
      message: "Project status updated successfully",
      data:{project:updatedProject}
    })


})
