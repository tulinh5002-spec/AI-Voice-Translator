import {
  Routes,
  Route,
  Link,
  useLocation,
  useNavigate,
} from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import SpeechToText from "./pages/SpeechToText";
import Translate from "./pages/Translate";
import TextToSpeech from "./pages/TextToSpeech";
import RealtimeTranslate from "./pages/RealtimeTranslate";
import VideoSubtitle from "./pages/VideoSubtitle";
import OAuthSuccess from "./pages/OAuthSuccess";
import HistoryManagement from "./pages/HistoryManagement";
import "./styles/App.css";

function App() {
  const location = useLocation();
  const navigate = useNavigate();

  const isAuthPage =
    location.pathname === "/" ||
    location.pathname === "/register";

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    navigate("/");
  };

  if (isAuthPage) {
    return (
      <Routes>
        <Route path="/" element={<Login />} />

        <Route
          path="/register"
          element={<Register />}
        />
      </Routes>
    );
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <h2>Voice AI</h2>

        <Link to="/dashboard">
          Dashboard
        </Link>

        <Link to="/speech-to-text">
          Speech to Text
        </Link>

        <Link to="/translate">
          Translate
        </Link>

        <Link to="/text-to-speech">
          Text to Speech
        </Link>

        <Link to="/realtime-translate">
          Realtime Translate
        </Link>

        <Link to="/video-subtitle">
          AI Subtitle
        </Link>

        <Link to="/history">
          History Management
        </Link>

        <div className="sidebar-bottom">
          <button
            className="logout-btn"
            onClick={handleLogout}
          >
            Đăng xuất
          </button>
        </div>
      </aside>

      <main className="content">
        <Routes>
          <Route
            path="/dashboard"
            element={<Dashboard />}
          />

          <Route
            path="/speech-to-text"
            element={<SpeechToText />}
          />

          <Route
            path="/translate"
            element={<Translate />}
          />

          <Route
            path="/text-to-speech"
            element={<TextToSpeech />}
          />

          <Route
            path="/realtime-translate"
            element={<RealtimeTranslate />}
          />

          <Route
            path="/video-subtitle"
            element={<VideoSubtitle />}
          />

          <Route
            path="/oauth-success"
            element={<OAuthSuccess />}
          />
          <Route path="/history" element={<HistoryManagement />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;