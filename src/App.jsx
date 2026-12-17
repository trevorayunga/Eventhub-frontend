import Navbar from "./components/Navbar";
import AppRoutes from "./routes/AppRoutes";

// The whole app: the bar on top, and the page under it.
function App() {
  return (
    <>
      <Navbar />
      <AppRoutes />
    </>
  );
}

export default App;