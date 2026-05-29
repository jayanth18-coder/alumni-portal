import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import "./index.css";
import { Switch, Route, Redirect } from "wouter";
import { Toaster } from "react-hot-toast";
import Login from "./pages/Login";
import Register from "./pages/Register";
import StudentDashboard from "./pages/StudentDashboard";
import AlumniDashboard from "./pages/AlumniDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import AlumniDirectory from "./pages/AlumniDirectory";
import AlumniProfile from "./pages/AlumniProfile";
import MyProfile from "./pages/MyProfile";
import Jobs from "./pages/Jobs";
import Messages from "./pages/Messages";
import Events from "./pages/Events";
import AdminUsers from "./pages/AdminUsers";
import AdminJobs from "./pages/AdminJobs";
import AdminEvents from "./pages/AdminEvents";
import AdminAddAlumni from "./pages/AdminAddAlumni";

export default function App() {
  return (
    <>
      <Switch>
        <Route path="/">
          <Redirect to="/login" />
        </Route>
        <Route path="/login">
          <Login />
        </Route>
        <Route path="/register">
          <Register />
        </Route>
        <Route path="/dashboard/student">
          <StudentDashboard />
        </Route>
        <Route path="/dashboard/alumni">
          <AlumniDashboard />
        </Route>
        <Route path="/dashboard/admin">
          <AdminDashboard />
        </Route>
        <Route path="/alumni">
          <AlumniDirectory />
        </Route>
        <Route path="/alumni/:id">
          {(params) => <AlumniProfile userId={parseInt(params.id)} />}
        </Route>
        <Route path="/profile">
          <MyProfile />
        </Route>
        <Route path="/jobs">
          <Jobs />
        </Route>
        <Route path="/messages">
          <Messages />
        </Route>
        <Route path="/events">
          <Events />
        </Route>
        <Route path="/admin/users">
          <AdminUsers />
        </Route>
        <Route path="/admin/jobs">
          <AdminJobs />
        </Route>
        <Route path="/admin/events">
          <AdminEvents />
        </Route>
        <Route path="/admin/alumni/add">
          <AdminAddAlumni />
        </Route>
        <Route>
          <div className="text-center p-5">
            <h2>404 - Page Not Found</h2>
            <p className="text-muted">The page you are looking for does not exist.</p>
          </div>
        </Route>
      </Switch>
      <Toaster position="top-right" toastOptions={{ style: { borderRadius: "10px", fontSize: "0.875rem" } }} />
    </>
  );
}
