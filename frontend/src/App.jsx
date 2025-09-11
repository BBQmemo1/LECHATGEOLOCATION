import './App.css';
import { BrowserRouter as Router, Routes, Route, Link, Navigate, useNavigate } from 'react-router-dom';
import { useState, useEffect } from "react";
import axios from "axios";

// Page Inscription
function Inscription() {
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  const handleRegister = async () => {
    try {
      const response = await axios.post("http://localhost:5002/api/register", {
        email,
        username,
        password,
      });

      if (response.data.success) {
        setMessage("Inscription réussie ! Vous pouvez maintenant vous connecter.");
      } else {
        setMessage(response.data.message || "Erreur lors de l'inscription");
      }
    } catch (err) {
      console.error(err);
      setMessage("Erreur serveur ou réseau");
    }
  };

  return (
    <div className="interfaceUser">
      <h2>Inscription</h2>
      <label>Adresse Email</label>
      <input className='labelJeu' type="text" value={email} onChange={(e) => setEmail(e.target.value)} />
      <label>Nom d'utilisateur</label>
      <input className='labelJeu' type="text" value={username} onChange={(e) => setUsername(e.target.value)} />
      <label>Mot de passe</label>
      <input className='labelJeu' type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
      <button className='boutonMain' onClick={handleRegister}>S'inscrire</button>
      {message && <p>{message}</p>}
    </div>
  );
}

// Page Connexion
function Connexion({ setIsConnected }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleLogin = async () => {
    try {
      const response = await axios.post("http://localhost:5002/api/login", {
        email,
        password,
      });

      if (response.data.success) {
        setIsConnected(true);
        localStorage.setItem("isConnected", "true");
        setError("");
        navigate("/"); // redirection après connexion
      } else {
        setError(response.data.message || "Erreur de connexion");
      }
    } catch (err) {
      console.error(err);
      setError("Erreur serveur ou réseau");
    }
  };

  return (
    <div className="interfaceUser">
      <h2>Connexion</h2>
      <label>Email</label>
      <input className='labelJeu' type="text" value={email} onChange={(e) => setEmail(e.target.value)} />
      <label>Mot de passe</label>
      <input className='labelJeu' type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
      <button className='boutonMain' onClick={handleLogin}>Se connecter</button>
      {error && <p style={{color:"red"}}>{error}</p>}
    </div>
  );
}

// Page Créer / Rejoindre une session
function CreerSession() {
  const [sessionName, setSessionName] = useState("");
  const [sessionCode, setSessionCode] = useState("");
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const handleCreate = async () => {
    try {
      const response = await axios.post(
        "http://localhost:5002/api/sessions",
        { roomname: sessionName, isPublic: true },
        { headers: { "X-User-Id": 1 } } // simulation userId = 1
      );

      setSessionCode(response.data.code); // récupérer le code généré
      setMessage(`Session créée ! Code : ${response.data.code}`);
    } catch (err) {
      console.error(err);
      setMessage(err.response?.data?.error || "Erreur serveur ou réseau");
    }
  };

  const handleJoin = async () => {
    if (!sessionCode) return setMessage("Entrez un code de session");

    try {
      const response = await axios.post(
        `http://localhost:5002/api/sessions/${sessionCode}/join`,
        {},
        { headers: { "X-User-Id": 1 } } // simulation userId = 1
      );
      setMessage(`Vous avez rejoint la session ${response.data.code}`);
    } catch (err) {
      console.error(err);
      setMessage(err.response?.data?.error || "Erreur serveur ou réseau");
    }
  };

  const handleDemo = () => {
    navigate("/jeu"); // redirection vers /jeu pour la démo
  };

  return (
    <div className="interfaceUser">
      <h2>Créer / Rejoindre une session</h2>
      <div className="containerCreateSession">
        <label className="labelJeu1">Nom de la session (pour créer)</label>
        <input
          className="labelJeu"
          type="text"
          value={sessionName}
          onChange={(e) => setSessionName(e.target.value)}
        />
        <button className="boutonMain" onClick={handleCreate}>
          Créer la session
        </button>

        <label className="labelJeu1">Code de session (pour rejoindre)</label>
        <input
          className="labelJeu"
          type="text"
          value={sessionCode}
          onChange={(e) => setSessionCode(e.target.value)}
        />
        <button className="boutonMain" onClick={handleJoin}>
          Rejoindre la session
        </button>

        <button className="boutonMain" onClick={handleDemo}>
          Démo (accéder à /jeu)
        </button>

        {message && <p>{message}</p>}
      </div>
    </div>
  );
}


// Navigation
function Nav({ isConnected, setIsConnected }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="header">
      <Link to="/"><h1>Géochat</h1></Link>

      <div className="burger" onClick={() => setMenuOpen(!menuOpen)}>
        <span></span>
        <span></span>
        <span></span>
      </div>

      <nav className={`navChat ${menuOpen ? "open" : ""}`}>
        {!isConnected ? (
          <>
            <Link to="/connexion" className="navBoutons" onClick={() => setMenuOpen(false)}>Connexion</Link>
            <Link to="/inscription" className="navBoutons" onClick={() => setMenuOpen(false)}>Inscription</Link>
          </>
        ) : (
          <button className="navBoutons" onClick={() => { 
            setIsConnected(false); 
            localStorage.removeItem("isConnected"); 
            setMenuOpen(false); 
          }}>
            Déconnexion
          </button>
        )}
      </nav>
    </header>
  );
}

// Pages d'accueil
function AccueilConnecte() {
  return (
    <div className="blocAccueil">
      <h2>Bienvenue !</h2>
      <p>Pour jouer, vous devez appartenir à une session.</p>
      <Link to="/session">
        <button className="boutonMain">Créer / Rejoindre une session</button>
      </Link>
    </div>
  );
}

function Accueil() {
  return (
    <div className="blocAccueil">
      <h2>Bienvenue sur Géochat !</h2>
      <p>Vous devez être connecté pour jouer.</p>
      <div className="containerBoutonsSession">
        <Link to="/connexion"><button className="boutonMain">Connexion</button></Link>
        <Link to="/inscription"><button className="boutonSessionCreate">Inscription</button></Link>
      </div>
    </div>
  );
}

// Page Jeu
function Jeu({ estLeChat, setEstLeChat }) {
  const [timer, setTimer] = useState(25);
  const [angle, setAngle] = useState(() => Math.floor(Math.random() * 360)); // angle aléatoire au chargement
  const [distance, setDistance] = useState(() => Math.floor(Math.random() * (500 - 100 + 1)) + 100); // distance aléatoire au chargement
  const [coords, setCoords] = useState(null);
  const [error, setError] = useState(null);

  // Timer pour l'actualisation des positions
  useEffect(() => {
    const interval = setInterval(() => {
      setTimer((prev) => {
        if (prev > 1) return prev - 1;

        // Quand le timer repart à 25 → nouvelle distance et nouvel angle
        setAngle(Math.floor(Math.random() * 360));
        setDistance(Math.floor(Math.random() * (500 - 100 + 1)) + 100);

        return 25;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Fonction pour récupérer la position
  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      setError("La géolocalisation n'est pas supportée par ce navigateur.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setCoords({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
        setError(null);
      },
      (err) => {
        setError("Impossible de récupérer la localisation : " + err.message);
      }
    );
  };

  return (
    <div className={estLeChat ? "theme-chat-accueil" : "theme-joueur-accueil"}>
      <div className="interfaceUser">
        <h2>{estLeChat ? "Vous êtes le chat !" : "Vous êtes un joueur !"}</h2>
        <p>La personne la plus proche de vous est à <b>{distance} m</b></p>
        <p>Actualisation des positions dans <b>{timer}</b> secondes.</p>

        <div className="cadreInvisible">
          <div className="flecheDirection" style={{ transform: `rotate(${angle}deg)` }}></div>
          <span className="cardinal north">N</span>
          <span className="cardinal south">S</span>
          <span className="cardinal east">E</span>
          <span className="cardinal west">O</span>
        </div>

        <button onClick={() => setEstLeChat(!estLeChat)}>Basculer rôle</button>
        <button onClick={handleGetLocation}>Actualiser sa localisation</button>

        {/* Affichage des coordonnées */}
        {coords && (
          <p style={{ marginTop: "10px" }}>
            Position actuelle : <br />
            Latitude : {coords.latitude.toFixed(5)}, Longitude : {coords.longitude.toFixed(5)}
          </p>
        )}

        {error && <p style={{ color: "red" }}>{error}</p>}
      </div>
    </div>
  );
}

// Composant principal
function App() {
  const [estLeChat, setEstLeChat] = useState(false);
  const [isConnected, setIsConnected] = useState(localStorage.getItem("isConnected") === "true");

  return (
    <Router>
      <div className={estLeChat ? "theme-chat" : "theme-joueur"}>
        <Nav isConnected={isConnected} setIsConnected={setIsConnected} />
        <Routes>
          <Route path="/" element={isConnected ? <AccueilConnecte /> : <Accueil />} />
          <Route path="/jeu" element={isConnected ? <Jeu estLeChat={estLeChat} setEstLeChat={setEstLeChat} /> : <Navigate to="/connexion" />} />
          <Route path="/session" element={isConnected ? <CreerSession /> : <Navigate to="/connexion" />} />
          <Route path="/inscription" element={<Inscription />} />
          <Route path="/connexion" element={<Connexion setIsConnected={setIsConnected} />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
