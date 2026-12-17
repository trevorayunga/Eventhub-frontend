import Footer from "./components/Footer";
import Navbar from "./components/Navbar";
import AppRoutes from "./routes/AppRoutes";

// The whole app: the bar on top, the page in the middle, the footer at the bottom.
// min-h-screen + flex-1 keeps the footer at the bottom even on short pages.
function App() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <div className="flex-1">
        <AppRoutes />
      </div>
      <Footer />
    </div>
  );
}

export default App;