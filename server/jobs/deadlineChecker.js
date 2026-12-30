import { checkDeadlineAlerts } from "../services/deadlineAlertService.js";

export const startDeadlineChecker = () => {
  // Server চালু হওয়ার সাথে সাথে check করবে
  checkDeadlineAlerts();

  // প্রতি 30 seconds পর check করবে
  setInterval(() => {
    checkDeadlineAlerts();
  }, 30 * 1000);

  console.log("Automatic deadline checker started.");
};