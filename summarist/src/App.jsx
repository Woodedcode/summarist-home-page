import Navbar from "./components/Navbar";
import Landing from "./components/Landing";
import Features from "./components/Features";
import Reviews from "./components/Reviews";
import Numbers from "./components/Numbers";
import Footer from "./components/Footer";
import AuthModal from "./components/AuthModal";
import {useState, useEffect} from 'react'
import { auth } from "./firebase";
import { onAuthStateChanged, signOut } from "firebase/auth";

function App() {
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [user,setUser] = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      console.log("Firebase user:", firebaseUser);
    });
    return () => unsubscribe();
  }, []);

  async function handleLogout() {
    try {
      await signOut(auth);  
    } catch (error) {
      console.error("Logout failed:", error)
    }
  }

  return (
    <>
        <Navbar 
          user={user}
          onOpenAuth={() => setIsAuthOpen(true)}
          onLogout={handleLogout}
        />
        {isAuthOpen && <AuthModal onClose={() => setIsAuthOpen(false)}/>}
          <Landing onOpenAuth={() => setIsAuthOpen(true)}/>
          <Features />
          <Reviews />
          <Numbers />
          <Footer />
    </>
  );
}

export default App;
