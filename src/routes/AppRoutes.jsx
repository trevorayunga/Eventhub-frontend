import { Route, Routes } from "react-router-dom";
import ProtectedRoute from "../components/ProtectedRoute";
import Admin from "../pages/Admin";
import CreateEvent from "../pages/CreateEvent";
import EventDetail from "../pages/EventDetail";
import Events from "../pages/Events";
import Home from "../pages/Home";
import Login from "../pages/Login";
import MyEvents from "../pages/MyEvents";
import NotFound from "../pages/NotFound";
import Profile from "../pages/Profile";
import Register from "../pages/Register";

// One line per page: the address on the left, the page on the right.
// Careful: "/events/new" must stay ABOVE "/events/:id", or "new" is read as an id.
function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/events" element={<Events />} />
      <Route path="/events/new" element={<CreateEvent />} />
      <Route path="/events/:id/edit" element={<CreateEvent />} />
      <Route path="/events/:id" element={<EventDetail />} />
      <Route
        path="/my-events"
        element={
          <ProtectedRoute>
            <MyEvents />
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin"
        element={
          <ProtectedRoute roles={["admin"]}>
            <Admin />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default AppRoutes;