import { Routes, Route, Link, useLocation } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import SpeechToText from "./pages/SpeechToText";
import Translate from "./pages/Translate";
import TextToSpeech from "./pages/TextToSpeech";
import RealtimeTranslate from "./pages/RealtimeTranslate";
import VideoSubtitle from "./pages/VideoSubtitle";
import "./styles/App.css";
import OAuthSuccess from "./pages/OAuthSuccess";

function App() {
  const location = useLocation();
  const isAuthPage = location.pathname === "/" || location.pathname === "/register";

  if (isAuthPage) {
    return (
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Routes>
    );
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <h2>Voice AI</h2>

        <Link to="/dashboard">Dashboard</Link>
        <Link to="/speech-to-text">Speech to Text</Link>
        <Link to="/translate">Translate</Link>
        <Link to="/text-to-speech">Text to Speech</Link>
        <Link to="/realtime-translate">Realtime Translate</Link>
        <Link to="/video-subtitle">AI Subtitle</Link>
      </aside>

      <main className="content">
        <Routes>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/speech-to-text" element={<SpeechToText />} />
          <Route path="/translate" element={<Translate />} />
          <Route path="/text-to-speech" element={<TextToSpeech />} />
          <Route path="/realtime-translate" element={<RealtimeTranslate />} />
          <Route path="/video-subtitle" element={<VideoSubtitle />} />
          <Route path="/oauth-success" element={<OAuthSuccess />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;