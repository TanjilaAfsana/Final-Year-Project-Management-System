import { asyncHandler } from "../middlewares/asyncHandler.js";
import ErrorHandler from "../middlewares/error.js";
import { User } from "../models/user.js";

export const createUser = async (userData) => {
  try {
    const user = new User(userData);
    return await user.save();
  } catch (error) {
    throw new Error(`Error creating user : ${error.message}`);
  }
};

export const updateUser = async (id, updateData) => {
  try {
    return await User.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    }).select("-password");
  } catch (error) {
    throw new Error(`Error updating user : ${error.message}`);
  }
};

export const getUserById = async (id) => {
  return await User.findById(id).select(
    "-password -resetPasswordToken -resetPasswordExpire",
  );
};

export const deleteUser = async (id) => {
  const user = await User.findById(id);

  if (!user) {
    throw new Error("User not found");
  }
  return await user.deleteOne();
};

export const getAllUsers = async () => {
  const query = { role: { $ne: "Admin" } };

  const users = await User.find(query)
    .select("-password -resetPasswordToken -resetPasswordExpire ")
    .sort({ createdAt: -1 });

  return users;
};
/*
export const assignSupervisorDirectly = async (studentId, supervisorId) => {
  const student = await User.findOne({ _id: studentId, role: "Student" });

  const supervisor = await User.findOne({ _id: supervisorId, role: "Teacher" });

  if (!student || !supervisor) {
    throw new Error("Student or supervisor not found");
  }

  if (!supervisor.hasCapacity()) {
    throw new Error("Supervisor has reached maximum student capacity");
  }

  /*
    if(student.supervisor){
        throw new Error("Student already has a supervisor")
    }
      

  student.supervisor = supervisorId;
  supervisor.assignedStudents.push(studentId);

  await Promise.all([student.save(), supervisor.save()]);

  return { student, supervisor };
};
*/

export const assignSupervisorDirectly = async (
  studentId,
  supervisorId
) => {
  const student = await User.findOne({
    _id: studentId,
    role: "Student",
  });

  const supervisor = await User.findOne({
    _id: supervisorId,
    role: "Teacher",
  });

  console.log("========== SUPERVISOR CHECK ==========");
console.log("Student ID:", studentId);
console.log("Supervisor ID:", supervisorId);
console.log("Supervisor Name:", supervisor?.name);
console.log("Supervisor Role:", supervisor?.role);
console.log("Assigned Students:", supervisor?.assignedStudents);
console.log("Assigned Count:", supervisor?.assignedStudents?.length);
console.log("Max Students:", supervisor?.maxStudents);
console.log("Student Current Supervisor:", student?.supervisor);
console.log("Student Requested Supervisor:", student?.supervisorRequest);
console.log("======================================");


  if (!student || !supervisor) {
    throw new Error("Student or supervisor not found");
  }

  if (!supervisor.hasCapacity()) {
    throw new Error(
      "Supervisor has reached maximum student capacity"
    );
  }

  student.supervisor = supervisorId;

  

  supervisor.assignedStudents.push(studentId);

  console.log("BEFORE STUDENT SAVE");

  await student.save();
  console.log("STUDENT SAVE DONE");

  console.log("BEFORE SUPERVISOR SAVE");

try {
    await supervisor.save();
    console.log("SUPERVISOR SAVE DONE");
} catch (error) {
    console.log("❌ SUPERVISOR SAVE ERROR");
    console.log(error);
    console.log("MESSAGE:", error.message);
    console.log("CODE:", error.code);
    console.log("KEY VALUE:", error.keyValue);
    throw error;
}
  await supervisor.save();
  console.log("SUPERVISOR SAVE DONE");

  return {
    student,
    supervisor,
  };
};


// copy from chatgpt
/*
export const assignSupervisorDirectly = async (
  studentId,
  supervisorId
) => {
  const student = await User.findOne({
    _id: studentId,
    role: "Student",
  });

  const supervisor = await User.findOne({
    _id: supervisorId,
    role: "Teacher",
  });

  if (!student) {
    throw new Error("Student not found");
  }

  if (!supervisor) {
    throw new Error("Supervisor not found");
  }

  if (!supervisor.hasCapacity()) {
    throw new Error(
      "Supervisor has reached maximum student capacity"
    );
  }

  if (student.supervisor) {
    throw new Error(
      "Student already has a supervisor"
    );
  }

  student.supervisor = supervisorId;

  supervisor.assignedStudents.push(studentId);

  await Promise.all([
    student.save(),
    supervisor.save(),
  ]);

  return {
    student,
    supervisor,
  };
};
*/
