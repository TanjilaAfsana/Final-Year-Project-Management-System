export const calculateProjectProgress = (project) => {
  if (!project) return 0;

  // Project completed
  if (project.status === "completed") {
    return 100;
  }

  // Proposal submitted
  if (!project.title || !project.description) {
    return 0;
  }

  // Proposal submitted
  let progress = 20;

  // Proposal approved
  if (project.status === "approved") {
    progress = 40;
  }

  // Supervisor assigned
  if (project.supervisor) {
    progress = 60;
  }

  // File uploaded
  if (
    project.status === "approved" &&
    project.supervisor &&
    project.files &&
    project.files.length > 0
  ) {
    progress = 80;
  }

  return progress;
};