"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "../firebase";

export default function Navbar() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  return (
    <nav style={{ 
      padding: "15px 30px", 
      background: "rgba(20, 20, 40, 0.8)", // Темний напівпрозорий
      backdropFilter: "blur(10px)",
      borderBottom: "1px solid rgba(255,255,255,0.1)",
      display: "flex", 
      justifyContent: "space-between", 
      alignItems: "center",
      position: "sticky",
      top: 0,
      zIndex: 100
    }}>
      {/* Логотип текстом у кольорах фестивалю */}
      <div style={{ fontWeight: "bold", fontSize: "1.5rem", letterSpacing: "1px", fontFamily: "sans-serif" }}>
        🌸 ROKARU <span style={{color: "#f1c40f"}}>FEST</span>
      </div>
      
      <div style={{ display: "flex", gap: "20px", alignItems: "center" }}>
        <Link href="/" style={{ color: "white" }}>Головна</Link>
        
        {user ? (
          <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
            <Link href="/dashboard" style={{ color: "#f1c40f" }}>👤 Кабінет</Link>
            <button 
              onClick={() => signOut(auth)} 
              style={{ background: "transparent", border: "1px solid #e74c3c", color: "#e74c3c", boxShadow: "none" }}
            >
              Вийти
            </button>
          </div>
        ) : (
          <div style={{ display: "flex", gap: "15px" }}>
            <Link href="/login" style={{ color: "white" }}>Увійти</Link>
            <Link href="/register" style={{ color: "#f1c40f" }}>Реєстрація</Link>
          </div>
        )}
      </div>
    </nav>
  );
}