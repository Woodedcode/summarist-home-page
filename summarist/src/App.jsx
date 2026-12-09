import Navbar from "./components/Navbar";
import Landing from "./components/Landing";
import Features from "./components/Features";
import Reviews from "./components/Reviews";
import Numbers from "./components/Numbers";
import Footer from "./components/Footer";
import AuthModal from "./components/AuthModal";
import { useState, useEffect } from "react";
import { auth } from "./firebase";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { Routes, Route, Navigate } from "react-router";
import ForYou from "./pages/ForYou";
import BookDetails from "./pages/BookDetails";
import Player from "./pages/Player";
import ChoosePlan from "./pages/ChoosePlan"

function App() {
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthLoading(false);
      console.log("Firebase finished checking");
    });
    return () => unsubscribe();
  }, []);

  async function handleLogout() {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Logout failed:", error);
    }
  }

  return (
    <>
      <Navbar
        user={user}
        onOpenAuth={() => setIsAuthOpen(true)}
        onLogout={handleLogout}
      />
      {isAuthOpen && <AuthModal onClose={() => setIsAuthOpen(false)} />}
      <Routes>
      <Route path="/choose-plan" element={<ChoosePlan />} />
        <Route
          path="/book/:id"
          element={
            <BookDetails user={user} onOpenAuth={() => setIsAuthOpen(true)} />
          }
        />

        <Route 
        path="/player/:id" 
        element={
        authLoading ? (
          <p>Checking authentication...</p>
          ) :  user ? (
            <Player />
          ) : (
            <Navigate to="/" replace />
          )} 
          />

        <Route
          path="/"
          element={
            <>
              <Landing onOpenAuth={() => setIsAuthOpen(true)} />
              <Features />
              <Reviews />
              <Numbers />
              <Footer />
            </>
          }
        />

        <Route
          path="/for-you"
          element={
            authLoading ? (
              <p>Checking authentication...</p>
            ) : user ? (
              <ForYou />
            ) : (
              <Navigate to="/" replace />
            )
          }
        />
      </Routes>
    </>
  );
}

export default App;
