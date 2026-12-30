import { connectDB } from "./config/db.js";
import app from "./app.js"
import { startDeadlineChecker } from "./jobs/deadlineChecker.js";

//-------------------
//Database connection
//-------------------

connectDB();

//-------------------
// Automatic Deadline Alert Checker
//-------------------

startDeadlineChecker();



//-------------------
//Start SERVER
//-------------------

const PORT = process.env.PORT || 4000;
const server = app.listen(PORT,()=>{

    console.log(`server is running on port ${PORT}`)

})

//-------------------
//Error Handling
//-------------------
process.on("unhandledRejection",(err)=>{
    console.error(`Unhandler Rejection:${err.message}`)
    server.close(()=> process.exit(1));
})

process.on("uncaughtException",(err)=>{
    console.error(`Uncaught Exception:${err.message}`)
    process.exit(1);
})

export default server;