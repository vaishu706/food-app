import { createBrowserRouter } from "react-router-dom";
import Root from "./components/Root";
import Login from "./components/Login";
import Signup from "./components/Signup";
import DonorDashboard from "./components/DonorDashboard";
import VolunteerDashboard from "./components/VolunteerDashboard";
import NGODashboard from "./components/NGODashboard";
import NotFound from "./components/NotFound";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Root,
    children: [
      { index: true, Component: Login },
      { path: "signup", Component: Signup },
      { path: "donor", Component: DonorDashboard },
      { path: "volunteer", Component: VolunteerDashboard },
      { path: "ngo", Component: NGODashboard },
      { path: "*", Component: NotFound },
    ],
  },
]);
