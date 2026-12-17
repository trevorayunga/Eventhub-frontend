import { Route, Routes } from "react-router-dom";
import Admin from "../pages/Admin";
import EventDetail from "../pages/EventDetail";
import Events from "../pages/Events";
import Home from "../pages/Home";
import MyEvents from "../pages/MyEvents";
import NotFound from "../pages/NotFound";

// One line per page: the address on the left, the page on the right.
// TODO (Auth & Users): add /login and /register here when those pages are ready.
// TODO (Events): add /events/new (CreateEvent) and /events/:id/edit here.
// Careful: "/events/new" must stay ABOVE "/events/:id", or "new" is read as an id.
function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/events" element={<Events />} />
      <Route path="/events/:id" element={<EventDetail />} />
      <Route path="/my-events" element={<MyEvents />} />
      <Route path="/admin" element={<Admin />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default AppRoutes;