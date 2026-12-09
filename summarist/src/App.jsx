import { useState, useEffect } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "./firebase";
import Navbar from "./components/Navbar";
import Landing from "./components/Landing";
import Features from "./components/Features";
import Reviews from "./components/Reviews";
import Numbers from "./components/Numbers";
import Footer from "./components/Footer";
import AuthModal from "./components/AuthModal";
import Sidebar from "./components/Sidebar";
import ForYou from "./pages/ForYou";
import BookDetails from "./pages/BookDetails";
import Player from "./pages/Player";
import ChoosePlan from "./pages/ChoosePlan";
import Settings from "./pages/Settings";
import Search from "./pages/Search";

function App() {
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [subscriptionStatus, setSubscriptionStatus] = useState("loading");
  const location = useLocation();

  const showSidebar =
    location.pathname === "/for-you" ||
    location.pathname === "/settings" ||
    location.pathname === "/search" ||
    location.pathname.startsWith("/book/") ||
    location.pathname.startsWith("/player/");

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthLoading(false);
      console.log("Firebase finished checking");
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      setSubscriptionStatus("signed-out");
      return;
    }

    let cancelled = false;

    async function loadSubscription() {
      setSubscriptionStatus("loading");

      try {
        const userRef = doc(db, "users", user.uid);
        const snapshot = await getDoc(userRef);

        if (!cancelled) {
          setSubscriptionStatus(
            snapshot.exists()
              ? snapshot.data().subscriptionStatus ?? "free"
              : "free"
          );
        }
      } catch (error) {
        console.error("Failed to load subscription:", error);

        if (!cancelled) {
          setSubscriptionStatus("error");
        }
      }
    }

    loadSubscription();

    return () => {
      cancelled = true;
    };
  }, [user, authLoading]);

  async function handleLogout() {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Logout failed:", error);
    }
  }

  <div className={showSidebar ? "app-layout" : ""}>
    {showSidebar && <Sidebar />}
  </div>

  return (
    <>
      <Navbar
        user={user}
        onOpenAuth={() => setIsAuthOpen(true)}
        onLogout={handleLogout}
      />

      {isAuthOpen && (
        <AuthModal onClose={() => setIsAuthOpen(false)} />
      )}

      <div className={showSidebar ? "app-layout" : ""}>
        {showSidebar && <Sidebar />}

        <div className={showSidebar ? "app-layout__content" : ""}>
          <Routes>
          <Route
          path="/search"
          element={
            authLoading ? (
              <p>Checking authentication...</p>
            ) : user ? (
              <Search />
            ) : (
              <Navigate to="/" replace />
            )
          }
          />
            <Route
              path="/settings"
              element={
                <Settings
                  user={user}
                  subscriptionStatus={subscriptionStatus}
                  onOpenAuth={() => setIsAuthOpen(true)}
                />
              }
            />

            <Route
              path="/choose-plan"
              element={
                <ChoosePlan subscriptionStatus={subscriptionStatus} />
              }
            />

            <Route
              path="/book/:id"
              element={
                <BookDetails
                  user={user}
                  onOpenAuth={() => setIsAuthOpen(true)}
                  subscriptionStatus={subscriptionStatus}
                />
              }
            />

            <Route
              path="/player/:id"
              element={
                authLoading ? (
                  <p>Checking authentication...</p>
                ) : user ? (
                  <Player subscriptionStatus={subscriptionStatus} />
                ) : (
                  <Navigate to="/" replace />
                )
              }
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
        </div>
      </div>
    </>
  );
}

export default App;
