"use client";
import { useEffect, useState } from "react";
import { collection, getDocs, updateDoc, deleteDoc, addDoc, doc, getDoc, Timestamp } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { useRouter } from "next/navigation";
import { db, auth } from "../../firebase";

export default function AdminPage() {
  const [applications, setApplications] = useState([]);
  const [events, setEvents] = useState([]);
  const [newEventName, setNewEventName] = useState("");
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        const userDoc = await getDoc(doc(db, "users", user.uid));
        if (userDoc.data()?.role !== "admin") router.push("/");
        else {
          await fetchData();
        }
      } else {
        router.push("/login");
      }
    });
    return () => unsubscribe();
  }, [router]);

  const fetchData = async () => {
    const appSnap = await getDocs(collection(db, "applications"));
    setApplications(appSnap.docs.map(d => ({ id: d.id, ...d.data() })));
    const eventSnap = await getDocs(collection(db, "events"));
    setEvents(eventSnap.docs.map(d => ({ id: d.id, ...d.data() })));
    setLoading(false);
  };

  const createEvent = async () => {
    if (!newEventName) return;
    await addDoc(collection(db, "events"), {
      name: newEventName,
      status: "open",
      createdAt: Timestamp.now()
    });
    setNewEventName("");
    fetchData();
    alert("Івент створено! 🎉");
  };

  const toggleEventStatus = async (id, currentStatus) => {
    const newStatus = currentStatus === "open" ? "closed" : "open";
    await updateDoc(doc(db, "events", id), { status: newStatus });
    fetchData();
  };

  const updateStatus = async (id, status) => {
    await updateDoc(doc(db, "applications", id), { status });
    setApplications(prev => prev.map(app => app.id === id ? { ...app, status } : app));
  };

  const deleteApplication = async (id) => {
    if (!confirm("Видалити?")) return;
    await deleteDoc(doc(db, "applications", id));
    setApplications(prev => prev.filter(app => app.id !== id));
  };

  if (loading) return <p style={{color: "white", textAlign:"center", marginTop: "50px"}}>Завантаження...</p>;

  return (
    <div style={{ maxWidth: "1000px", margin: "0 auto", padding: "20px", color: "white" }}>
      <h1 style={{ textAlign: "center", color: "#f1c40f", marginBottom: "30px" }}>👑 Панель Організатора</h1>

      {/* --- БЛОК КЕРУВАННЯ ІВЕНТАМИ --- */}
      <div style={{ background: "#16213e", padding: "25px", borderRadius: "15px", marginBottom: "40px", border: "1px solid rgba(255,255,255,0.1)" }}>
        <h2 style={{ marginTop: 0, color: "#a29bfe" }}>📅 Керування Івентами</h2>
        <div style={{ display: "flex", gap: "10px", marginBottom: "20px" }}>
          <input 
            placeholder="Назва нового фестивалю..." 
            value={newEventName}
            onChange={(e) => setNewEventName(e.target.value)}
            style={{ flex: 1, padding: "12px", background: "rgba(0,0,0,0.3)", border: "1px solid #555", color: "white" }}
          />
          <button onClick={createEvent} style={{ background: "linear-gradient(45deg, #f1c40f, #e67e22)" }}>Створити</button>
        </div>

        <div style={{ display: "grid", gap: "10px" }}>
          {events.map(ev => (
            <div key={ev.id} style={{ 
              display: "flex", justifyContent: "space-between", alignItems: "center",
              padding: "15px", 
              borderRadius: "10px",
              border: "1px solid rgba(255,255,255,0.05)",
              background: ev.status === "open" ? "rgba(46, 204, 113, 0.1)" : "rgba(231, 76, 60, 0.1)" 
            }}>
              <span style={{ fontSize: "1.1rem" }}>
                <b>{ev.name}</b> 
                <span style={{ marginLeft: "10px", fontSize: "0.9rem", color: ev.status === "open" ? "#2ecc71" : "#e74c3c" }}>
                  ({ev.status === "open" ? "🟢 Відкрито" : "🔴 Зачинено"})
                </span>
              </span>
              <button onClick={() => toggleEventStatus(ev.id, ev.status)} style={{ padding: "8px 15px", fontSize: "0.9rem", background: "#333", border: "1px solid #555" }}>
                {ev.status === "open" ? "Закрити" : "Відкрити"}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* --- СПИСОК ЗАЯВОК --- */}
      <h2 style={{ color: "#f1c40f", borderBottom: "1px solid #444", paddingBottom: "10px" }}>Всі заявки ({applications.length})</h2>
      <div style={{ display: "grid", gap: "20px", marginTop: "20px" }}>
        {applications.map((app) => (
          <div key={app.id} style={{ 
            border: "1px solid rgba(255,255,255,0.1)", 
            padding: "25px", 
            borderRadius: "15px", 
            background: "#16213e",
            boxShadow: "0 4px 10px rgba(0,0,0,0.2)"
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "15px" }}>
              <span style={{ background: "#0f0c29", color: "#a29bfe", padding: "5px 12px", borderRadius: "15px", fontSize: "0.9rem", fontWeight: "bold" }}>
                {app.eventName || "Архів"}
              </span>
              <span style={{ 
                fontWeight: "bold", 
                color: app.status === "accepted" ? "#2ecc71" : app.status === "rejected" ? "#e74c3c" : "#f1c40f" 
              }}>
                {app.status.toUpperCase()}
              </span>
            </div>

            <h3 style={{ margin: "0 0 10px 0", color: "white", fontSize: "1.3rem" }}>
              {app.participantName} <span style={{fontSize: "0.8em", color: "#aaa", fontWeight: "normal"}}>({app.role === "cosplayer" ? "🎭 Косплеєр" : "📸 Медіа"})</span>
            </h3>
            
            <div style={{ background: "rgba(0,0,0,0.2)", padding: "15px", borderRadius: "10px", color: "#ddd" }}>
              {app.role === "cosplayer" ? (
                <>
                  <p style={{margin: "5px 0"}}><strong>Персонаж:</strong> {app.characterName}</p>
                  <p style={{margin: "5px 0"}}><strong>Фендом:</strong> {app.fandom}</p>
                  <p style={{margin: "5px 0"}}><strong>Категорія:</strong> {app.category}</p>
                </>
              ) : (
                <p style={{margin: "5px 0"}}><strong>Тип акредитації:</strong> {app.accreditationType}</p>
              )}
            </div>

            <div style={{ marginTop: "15px", display: "flex", gap: "15px", flexWrap: "wrap", fontSize: "0.9rem" }}>
              {app.photoCostumeUrl && <a href={app.photoCostumeUrl} target="_blank" style={{color: "#f1c40f"}}>📸 Фото костюма</a>}
              {app.photoCharacterUrl && <a href={app.photoCharacterUrl} target="_blank" style={{color: "#f1c40f"}}>🖼 Фото перс.</a>}
              {app.musicUrl && <a href={app.musicUrl} target="_blank" style={{color: "#f1c40f"}}>🎵 Музика</a>}
              {app.portfolioUrl && <a href={app.portfolioUrl} target="_blank" style={{color: "#f1c40f"}}>📂 Портфоліо</a>}
            </div>

            <div style={{ marginTop: "20px", display: "flex", gap: "10px" }}>
              <button onClick={() => updateStatus(app.id, "accepted")} style={{ background: "#27ae60", flex: 1 }}>Прийняти</button>
              <button onClick={() => updateStatus(app.id, "rejected")} style={{ background: "#e67e22", flex: 1 }}>Відхилити</button>
              <button onClick={() => deleteApplication(app.id)} style={{ background: "#c0392b", flex: 0.5 }}>🗑️</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}