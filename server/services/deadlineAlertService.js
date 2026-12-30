import { Deadline } from "../models/deadline.js";
import { Project } from "../models/project.js";
import { Notification } from "../models/notification.js";
import * as notificationServices from "./notificationServices.js";

export const checkDeadlineAlerts = async () => {
  try {
    const now = new Date();

    const deadlines = await Deadline.find({
      dueDate: { $exists: true },
    }).lean();

    console.log("TOTAL DEADLINES:", deadlines.length);

    for (const deadline of deadlines) {
      console.log("================================");
      console.log("DEADLINE NAME:", deadline.name);
      console.log("DUE DATE:", deadline.dueDate);
      console.log("PROJECT ID:", deadline.project);

      // Project না থাকলে skip
      if (!deadline.project) {
        console.log("❌ SKIPPED: No project");
        continue;
      }

      // প্রথমে project বের করতে হবে
      const project = await Project.findById(deadline.project)
        .select("student files status title")
        .lean();

      // Project না পাওয়া গেলে skip
      if (!project) {
        console.log("❌ SKIPPED: Project not found");
        continue;
      }

      console.log("PROJECT TITLE:", project.title);
      console.log("STUDENT:", project.student);
      console.log("STATUS:", project.status);
      console.log("FILES COUNT:", project.files?.length || 0);

      // Completed project হলে notification লাগবে না
      if (project.status === "completed") {
        console.log("❌ SKIPPED: Project completed");
        continue;
      }

      // File already submitted হলে notification লাগবে না
      if (project.files && project.files.length > 0) {
        console.log("❌ SKIPPED: Files already submitted");
        continue;
      }

      const deadlineDate = new Date(deadline.dueDate);

      const difference =
        deadlineDate.getTime() - now.getTime();

      const daysLeft = Math.ceil(
        difference / (1000 * 60 * 60 * 24)
      );

      console.log("NOW:", now);
      console.log("DEADLINE DATE:", deadlineDate);
      console.log("DAYS LEFT:", daysLeft);

      let message = "";
      let priority = "medium";

      // 3 days remaining
      if (daysLeft === 3) {
        message = `Your "${deadline.name}" deadline is in 3 days. Please submit your required file.`;
        priority = "medium";
      }

      // 2 days remaining
      else if (daysLeft === 2) {
        message = `Your "${deadline.name}" deadline is in 2 days. Please submit your required file.`;
        priority = "medium";
      }

      // 1 day remaining
      else if (daysLeft === 1) {
        message = `Urgent! Your "${deadline.name}" deadline is tomorrow. Please submit your required file.`;
        priority = "high";
      }

      // Deadline today
      else if (daysLeft === 0) {
        message = `Urgent! Your "${deadline.name}" deadline is today. Please submit your required file immediately.`;
        priority = "high";
      }

      // Deadline passed
      else if (daysLeft < 0) {
        message = `Your "${deadline.name}" deadline has passed, but your required file has not been submitted.`;
        priority = "high";
      }

      // No matching condition
      else {
        console.log("❌ SKIPPED: No alert condition matched");
        continue;
      }

      console.log("MESSAGE:", message);
      console.log("PRIORITY:", priority);

      // Duplicate notification check
      const existingNotification =
        await Notification.findOne({
          user: project.student,
          type: "deadline",
          message,
        });

      if (existingNotification) {
        console.log(
          "⚠️ SKIPPED: Notification already exists"
        );
        continue;
      }

      console.log("🔔 CREATING NOTIFICATION...");

      await notificationServices.notifyUser(
        project.student,
        message,
        "deadline",
        "/student/upload-files",
        priority
      );

      console.log(
        "✅ Deadline notification created for:",
        project.student
      );
    }

    console.log("Deadline alert check completed");

  } catch (error) {
    console.error(
      "Deadline alert checker error:",
      error
    );
  }
};