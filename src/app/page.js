"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../firebase";

export default function Home() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  return (
    <div style={{ fontFamily: "sans-serif", color: "#333" }}>
      
      {/* 1. ГЕРОЙ-БЛОК (Верхня частина) */}
      <section style={{ 
        textAlign: "center", 
        padding: "80px 20px", 
        background: "linear-gradient(135deg, #6c5ce7, #a29bfe)", 
        color: "white",
        borderRadius: "0 0 20px 20px"
      }}>
        <h1 style={{ fontSize: "3rem", margin: "0 0 20px 0" }}>Join our club today!</h1>
        <p style={{ fontSize: "1.2rem", maxWidth: "600px", margin: "0 auto 30px" }}>
          Найбільший фестиваль косплею, коміксів та гік-культури! 
          Подай заявку на дефіле, знайди нових друзів та стань зіркою сцени.
        </p>
        
        <div style={{ display: "flex", gap: "15px", justifyContent: "center" }}>
          {!user ? (
            <>
              <Link href="/register" style={{ 
                padding: "15px 30px", background: "#ffeaa7", color: "#333", 
                textDecoration: "none", borderRadius: "30px", fontWeight: "bold", fontSize: "1.1rem" 
              }}>
                Стати учасником 🚀
              </Link>
              <Link href="/login" style={{ 
                padding: "15px 30px", background: "rgba(255,255,255,0.2)", color: "white", 
                textDecoration: "none", borderRadius: "30px", fontWeight: "bold", fontSize: "1.1rem", border: "1px solid white" 
              }}>
                Увійти
              </Link>
            </>
          ) : (
            <Link href="/apply" style={{ 
              padding: "15px 30px", background: "#55efc4", color: "#2d3436", 
              textDecoration: "none", borderRadius: "30px", fontWeight: "bold", fontSize: "1.1rem", boxShadow: "0 4px 15px rgba(0,0,0,0.2)" 
            }}>
              Подати заявку зараз 🔥
            </Link>
          )}
        </div>
      </section>

      {/* 2. ІНФО-БЛОКИ */}
      <div style={{ maxWidth: "1000px", margin: "60px auto", padding: "0 20px", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "40px" }}>
        
        <div style={{ textAlign: "center", padding: "20px", border: "1px solid #eee", borderRadius: "10px", boxShadow: "0 5px 15px rgba(0,0,0,0.05)" }}>
          <div style={{ fontSize: "3rem", marginBottom: "10px" }}>🎭</div>
          <h3>Для Косплеєрів</h3>
          <p>Solo, Duo, Group дефіле. Покажіть свої костюми на великій сцені та вигравайте призи!</p>
        </div>

        <div style={{ textAlign: "center", padding: "20px", border: "1px solid #eee", borderRadius: "10px", boxShadow: "0 5px 15px rgba(0,0,0,0.05)" }}>
          <div style={{ fontSize: "3rem", marginBottom: "10px" }}>💃</div>
          <h3>K-Pop Cover Dance</h3>
          <p>Змагання танцювальних команд. Драйв, емоції та найкраща хореографія.</p>
        </div>

        <div style={{ textAlign: "center", padding: "20px", border: "1px solid #eee", borderRadius: "10px", boxShadow: "0 5px 15px rgba(0,0,0,0.05)" }}>
          <div style={{ fontSize: "3rem", marginBottom: "10px" }}>🎟️</div>
          <h3>Для Глядачів</h3>
          <p>Ярмарок, фотозони, лекції та зустрічі з відомими гостями.</p>
        </div>

      </div>

      {/* 3. ФУТЕР (Підвал) */}
      <footer style={{ textAlign: "center", padding: "40px", background: "#2d3436", color: "#b2bec3", marginTop: "50px" }}>
        <p>© 2026 Cosplay Event System. Created with Next.js & Firebase.</p>
      </footer>

    </div>
  );
}