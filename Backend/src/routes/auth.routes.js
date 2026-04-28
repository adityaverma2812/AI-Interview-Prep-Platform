const { Router } = require('express');
const authController = require("../controllers/auth.controller");
const authMiddleware = require("../middlewares/auth.middleware")
const authUser = authMiddleware.authUser;

const authRouter = Router();


// @route POST  /api/auth/register
// @desription  Register a new user
// @access Public

authRouter.post("/register", authController.registerUserController)




// @route POST  /api/auth/login
// @desription  Login a user
// @access Public

authRouter.post("/login", authController.loginUserController)


/*
* @route GET  /api/auth/logout
* @description  Logout a user, expects token in the request cookies
* @access Public
*/

authRouter.get("/logout", authController.logoutUserController)



/*
 *@route GET  /api/auth/get me
 *@description get the current logged in user details
 @access private
*/

authRouter.get("/get-me",authUser,authController.getMeController)



module.exports = authRouter;