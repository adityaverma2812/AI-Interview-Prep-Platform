const express = require('express');
const authMiddleware = require("../middlewares/auth.middleware")
const interviewController = require("../controllers/interview.controller")
const upload = require("../middlewares/file.middleware")


const interviewRouter = express.Router();



/*
* @route POST /api/interview
* @desc Generate interview report on the basis of resume, self description and job description
* @access Private   
*/


interviewRouter.post("/",authMiddleware.authUser,upload.single("resume"),interviewController.generateInterViewReportController)



/*
* @route GET /api/interview/report/:interviewID
* @description get interview report by interviewId.
@access private
*/

interviewRouter.get("/report/:interviewId", authMiddleware.authUser, interviewController.getInterviewReportByIdController)



/*
* @route GET /api/interview/
* @description get all interview reports of logged in user.
@access private
*/

interviewRouter.get("/",authMiddleware.authUser,interviewController.getAllInterviewReportsController)



/*
@route GET /api/interview/resume/pdf
@description generate resume pdf on the basis of user self description , resume description , resume content and job description
@access private
*/

// interview.routes.js
interviewRouter.post("/resume/pdf/:interviewReportId", authMiddleware.authUser, interviewController.generateResumePdfController)

module.exports = interviewRouter;