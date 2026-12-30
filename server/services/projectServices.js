import ErrorHandler from "../middlewares/error.js";
import { Project } from "../models/project.js";
import fs from "fs";
import path from "path";
import { calculateProjectProgress } from "../utils/calculateProjectProgress.js";

export const getProjectByStudent = async (studentId) => {
  return await Project.findOne({ student: studentId }).sort({ createdAt: -1 });
};
/*
export const createProject = async (projectData) => {
  const project = new Project(projectData);
  await project.save();
  return project;
};
*/

export const createProject = async (projectData) => {
  const project = new Project(projectData);

  await project.save();

  await updateAutomaticProgress(project._id);

  return project;
};

export const updateAutomaticProgress = async (projectId) => {
  const project = await Project.findById(projectId);

  if (!project) {
    throw new ErrorHandler("Project not found", 404);
  }

  const progress = calculateProjectProgress(project);

  project.progress = progress;

  await project.save();

  return project;
};

export const getProjectById = async (id) => {
  const project = await Project.findById(id)
    .populate("student", "name email")
    .populate("supervisor", "name email")
    .populate("feedback.supervisorId", "name email");

  if (!project) {
    throw new ErrorHandler("Project not found ", 404);
  }
  return project;
};

export const addFilesToProject = async (projectId, files) => {
  const project = await Project.findById(projectId);
  if (!project) {
    throw new ErrorHandler("Project not found ", 404);
  }

  const fileMetaData = files.map((file) => ({
    fileType: file.mimetype,
    fileUrl: file.path,
    originalName: file.originalname,
    uploadedAt: new Date(),
  }));

  project.files.push(...fileMetaData);
 
  await project.save();
     // Automatically update progress
  await updateAutomaticProgress(project._id);
  return project;
};

/*
export const getAllProjects = async () => {
  const projects = (
    await Project.find()
      .populate("student", "name email")
      .populate("supervisor", "name email")
  ).sort({ createdAt: -1 });
  
  return projects;
};
*/

export const getAllProjects = async () => {
  const projects = await Project.find()
    .populate("student", "name email")
    .populate("supervisor", "name email")
    .sort({ createdAt: -1 });

  return projects;
};

// chat gpt code add korchi eta video te chilo na

export const streamDownload = async (fileUrl, res, fileName) => {
  try {
    const filePath = path.resolve(fileUrl);

    if (!fs.existsSync(filePath)) {
      throw new ErrorHandler("File not found on server", 404);
    }

    res.download(filePath, fileName, (err) => {
      if (err) {
       /*console.error("Download error:", err);*/

        if (!res.headersSent) {
          res.status(500).json({
            success: false,
            message: "Failed to download file",
          });
        }
      }
    });
  } catch (error) {
    /* console.error("streamDownload error:", error);*/
    throw error;
  }
};

export const markComplete = async (projectId) => {
  const project = await Project.findByIdAndUpdate(
    projectId,
    { status: "completed" ,
      //chat gpt theke progress: 100eta
      progress: 100
    },
    { new: true, runValidators: true },
  )
    .populate("student", "name email")
    .populate("supervisor", "name email");

    if(!project){
      throw new ErrorHandler("Project not found",404)
    }

    return project;


};

// progress tracker er jonno
/*
export const updateProjectProgress = async (projectId, progress) => {
  const project = await Project.findByIdAndUpdate(
    projectId,
    {
      progress,
    },
    {
      new: true,
      runValidators: true,
    },
  )
    .populate("student", "name email")
    .populate("supervisor", "name email");

  if (!project) {
    throw new ErrorHandler("Project not found", 404);
  }

  return project;
};
*/




export const addFeedback = async (
  projectId,
  supervisorId,
  message,
  title,
  type
) => {
  const project = await Project.findById(projectId);

  if(!project){
      throw new ErrorHandler("Project not found",404)
    }

    project.feedback.push({
      supervisorId,
      message,
      title,
      type,
     
    });

    await project.save();
    const latestFeedback = project.feedback[project.feedback.length - 1];
    return { project, latestFeedback};

};

/*
export const getProjectsBySupervisor= async (supervisorId) => {
  return await getAllProjects({supervisor: supervisorId})
}
  */
  

export const getProjectsBySupervisor = async (supervisorId) => {
  const projects = await Project.find({
    supervisor: supervisorId,
  })
    .populate("student", "name email")
    .populate("supervisor", "name email")
    .sort({ createdAt: -1 });

  return projects;
};


export const updateProject = async(id,updatedData)=>{
  const project = await Project.findByIdAndUpdate(id, updatedData, {
    new:true,
    runValidators: true,
  })
  .populate("student", "name email")
  .populate("supervisor", "name email");

  if(!project) {
    throw new ErrorHandler("Project not found", 404);
  }

  return project;

}





