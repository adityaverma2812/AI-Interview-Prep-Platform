import { RouterProvider } from "react-router"
import { router } from "./app.routes.jsx"
import { AuthProvided } from "./features/auth/auth.context"
import { InterviewProvider } from "./features/interview/interview.context.jsx"



function App() {
 
  return (
    <AuthProvided>

    <InterviewProvider>
      <RouterProvider router={router} />
    </InterviewProvider>
    </AuthProvided>
  )
}

export default App


