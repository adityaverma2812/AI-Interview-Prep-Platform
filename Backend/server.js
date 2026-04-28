require('dotenv').config();
const app = require('./src/app');
const connectToDB = require('./src/config/database');
// const aiService = require('./src/services/ai.service')
// const { resume, selfDescription, jobDescription } = require("./src/services/temp");
// const generateInterviewReport = require("./src/services/ai.service").generateInterviewReport;

connectToDB();
//aiService.invokeGeminiAi();
// generateInterviewReport(
//     resume,
//     selfDescription,
//     jobDescription  
// )


app.listen(3000, () => {
    console.log("Server is running on port 3000");
    
})