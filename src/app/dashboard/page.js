"use client";
import { useEffect, useState } from "react";
import { collection, query, where, getDocs } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { useRouter } from "next/navigation";
import { db, auth } from "../../firebase";

export default function DashboardPage() {
  const [user, setUser] = useState(null);
  const [myApplications, setMyApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (!currentUser) {
        router.push("/login");
      } else {
        setUser(currentUser);
        fetchMyApplications(currentUser.uid);
      }
    });
    return () => unsubscribe();
  }, [router]);

  const fetchMyApplications = async (userId) => {
    try {
      const q = query(collection(db, "applications"), where("userId", "==", userId));
      const querySnapshot = await getDocs(q);
      const apps = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setMyApplications(apps);
    } catch (error) {
      console.error("Помилка:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <p style={{textAlign: "center", marginTop: "50px", color: "white"}}>Завантаження даних... ⏳</p>;

  return (
    <div style={{ maxWidth: "900px", margin: "50px auto", padding: "20px", fontFamily: "sans-serif" }}>
      <h1 style={{ color: "#f1c40f", textTransform: "uppercase", marginBottom: "30px" }}>👋 Привіт, {user?.email}</h1>
      <h2 style={{ color: "white", borderBottom: "1px solid #444", paddingBottom: "10px" }}>Мої заявки</h2>

      {myApplications.length === 0 ? (
        <div style={{ textAlign: "center", marginTop: "40px", padding: "40px", background: "#16213e", borderRadius: "20px" }}>
          <p style={{ color: "#ccc", fontSize: "1.2rem" }}>Ви ще не подали жодної заявки.</p>
          <a href="/apply" style={{ 
            display: "inline-block",
            marginTop: "15px",
            background: "linear-gradient(45deg, #f1c40f, #e67e22)", 
            color: "#1a1a2e", 
            padding: "12px 30px", 
            textDecoration: "none", 
            borderRadius: "30px",
            fontWeight: "bold"
          }}>
            Подати заявку зараз 🚀
          </a>
        </div>
      ) : (
        <div style={{ display: "grid", gap: "25px", marginTop: "20px" }}>
          {myApplications.map(app => (
            <div key={app.id} style={{ 
              border: "1px solid rgba(255,255,255,0.1)", 
              padding: "25px", 
              borderRadius: "15px",
              background: "#16213e", /* Темний фон картки */
              boxShadow: "0 4px 15px rgba(0,0,0,0.3)",
              display: "flex",
              flexDirection: "column",
              gap: "10px"
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "10px" }}>
                <div>
                  <h3 style={{ margin: "0 0 5px 0", color: "#f1c40f", fontSize: "1.4rem" }}>
                    {app.participantName}
                  </h3>
                  <p style={{ margin: 0, color: "#a29bfe", fontWeight: "bold" }}>
                    {app.eventName || "Невідомий івент"}
                  </p>
                </div>
                
                {/* КОЛЬОРОВИЙ СТАТУС */}
                <span style={{ 
                  fontWeight: "bold",
                  padding: "8px 15px",
                  borderRadius: "20px",
                  fontSize: "0.9rem",
                  color: "#1a1a2e",
                  backgroundColor: 
                    app.status === "accepted" ? "#2ecc71" : // Зелений
                    app.status === "rejected" ? "#e74c3c" : // Червоний
                    "#f1c40f" // Жовтий
                }}>
                  {app.status === "under_review" ? "⏳ На розгляді" : 
                   app.status === "accepted" ? "✅ Прийнято" : "❌ Відхилено"}
                </span>
              </div>

              <div style={{ background: "rgba(0,0,0,0.2)", padding: "15px", borderRadius: "10px", marginTop: "10px" }}>
                {app.role === "cosplayer" ? (
                  <>
                    <p style={{ margin: "5px 0", color: "#ddd" }}>🎭 <strong>Роль:</strong> Косплеєр</p>
                    <p style={{ margin: "5px 0", color: "#ddd" }}>👤 <strong>Персонаж:</strong> {app.characterName}</p>
                    <p style={{ margin: "5px 0", color: "#ddd" }}>🎬 <strong>Фендом:</strong> {app.fandom}</p>
                    <p style={{ margin: "5px 0", color: "#ddd" }}>🏆 <strong>Категорія:</strong> {app.category}</p>
                  </>
                ) : (
                  <>
                    <p style={{ margin: "5px 0", color: "#ddd" }}>📸 <strong>Роль:</strong> Медіа</p>
                    <p style={{ margin: "5px 0", color: "#ddd" }}>🎫 <strong>Тип:</strong> {app.accreditationType}</p>
                  </>
                )}
                <p style={{ margin: "5px 0", color: "#888", fontSize: "0.9rem" }}>📅 Подано: {app.createdAt?.toDate().toLocaleDateString()}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}