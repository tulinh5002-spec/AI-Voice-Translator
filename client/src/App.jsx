import {
  Routes,
  Route,
  Link,
  Navigate,
  useLocation,
  useNavigate,
} from "react-router-dom";

import {
  HiHome,
  HiMicrophone,
  HiTranslate,
  HiVolumeUp,
  HiGlobe,
  HiCollection,
  HiClock,
  HiChatAlt2,
} from "react-icons/hi";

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
import Profile from "./pages/Profile";
import FeedbackWidget from "./components/FeedbackWidget";

import AdminLayout from "./pages/AdminLayout";
import AdminDashboard from "./pages/AdminDashboard";
import AdminUsers from "./pages/AdminUsers";
import AdminTranslations from "./pages/AdminTranslations";
import AdminFiles from "./pages/AdminFiles";
import AdminLanguages from "./pages/AdminLanguages";
import AdminAI from "./pages/AdminAI";
import AdminFeedback from "./pages/AdminFeedback";
import AdminReports from "./pages/AdminReports";
import AdminMeetingSubtitles from "./pages/AdminMeetingSubtitles";
import CallTranslate from "./pages/CallTranslate";


import "./styles/App.css";

function App() {
  const location = useLocation();
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("adminToken");
    localStorage.removeItem("admin");

    navigate("/");
  };

  const getAvatarUrl = () => {
    if (!user?.avatar) {
      return "https://i.imgur.com/HeIi0wU.png";
    }

    if (user.avatar.startsWith("http")) {
      return user.avatar;
    }

    if (user.avatar.startsWith("/uploads")) {
      return `http://localhost:5000${user.avatar}`;
    }

    return `http://localhost:5000/uploads/avatars/${user.avatar}`;
  };

  const avatarUrl = getAvatarUrl();

  return (
    <Routes>

      {/* LOGIN */}
      <Route path="/" element={<Login />} />

      {/* REGISTER */}
      <Route path="/register" element={<Register />} />

      {/* ADMIN */}
      <Route path="/admin" element={<AdminLayout />}>
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="users" element={<AdminUsers />} />
        <Route
          path="translations"
          element={<AdminTranslations />}
        />
        <Route path="files" element={<AdminFiles />} />
        <Route path="languages" element={<AdminLanguages />} />
        <Route path="ai" element={<AdminAI />} />
        <Route path="/admin/feedback" element={<AdminFeedback />} />
        <Route path="reports" element={<AdminReports />} />
        <Route path="meeting-subtitles" element={<AdminMeetingSubtitles />} />

      </Route>

      {/* USER */}
      <Route
        path="*"
        element={
          <div className="app">
            <aside className="sidebar">
              <h2>Voice AI</h2>

              <Link to="/profile">
                <img
                  src={avatarUrl}
                  alt="avatar"
                  className="sidebar-avatar"
                  onError={(e) => {
                    e.currentTarget.src =
                      "https://i.imgur.com/HeIi0wU.png";
                  }}
                />

                <span>Profile</span>
              </Link>

              <Link to="/dashboard">
                <HiHome className="sidebar-icon" />
                <span>Dashboard</span>
              </Link>

              <Link to="/speech-to-text">
                <HiMicrophone className="sidebar-icon" />
                <span>Speech to Text</span>
              </Link>

              <Link to="/translate">
                <HiTranslate className="sidebar-icon" />
                <span>Translate</span>
              </Link>

              <Link to="/text-to-speech">
                <HiVolumeUp className="sidebar-icon" />
                <span>Text to Speech</span>
              </Link>

              <Link to="/realtime-translate">
                <HiGlobe className="sidebar-icon" />
                <span>Realtime Translate</span>
              </Link>

              <Link to="/video-subtitle">
                <HiCollection className="sidebar-icon" />
                <span>AI Subtitle</span>
              </Link>

              <Link to="/call-translate">
                <HiChatAlt2 className="sidebar-icon" />
                <span>Dịch cuộc họp</span>
              </Link>

              <Link to="/history">
                <HiClock className="sidebar-icon" />
                <span>History Management</span>
              </Link>



              <div className="sidebar-bottom">
                <button
                  className="logout-btn"
                  onClick={handleLogout}
                >
                  Đăng xuất
                </button>
                <FeedbackWidget />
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

                <Route
                  path="/profile"
                  element={<Profile />}
                />

                <Route
                  path="/call-translate"
                  element={<CallTranslate />}
                />

                <Route
                  path="/history"
                  element={<HistoryManagement />}
                />


                {/* route lỗi */}
                <Route
                  path="*"
                  element={<Navigate to="/dashboard" />}
                />
              </Routes>
            </main>
          </div>
        }
      />
    </Routes>
  );
}

export default App;