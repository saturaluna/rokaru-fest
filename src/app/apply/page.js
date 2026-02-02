"use client";
import { useState, useEffect } from "react";
import { collection, addDoc, getDocs, query, where, Timestamp } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { useRouter } from "next/navigation";
import { db, auth } from "../../firebase";

export default function ApplyPage() {
  const [user, setUser] = useState(null);
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [events, setEvents] = useState([]); 
  
  const [selectedEvent, setSelectedEvent] = useState("");
  const [role, setRole] = useState("cosplayer"); 
  
  const [formData, setFormData] = useState({
    participantName: "",
    characterName: "",
    fandom: "",
    category: "",
    photoCostumeUrl: "",
    photoCharacterUrl: "",
    musicUrl: "",
    accreditationType: "Photographer",
    portfolioUrl: "",
    socialUrl: "",
    comment: "",
    scriptUrl: "" 
  });

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      if (!u) router.push("/login");
      else setUser(u);
    });
    
    const fetchEvents = async () => {
      const q = query(collection(db, "events"), where("status", "==", "open"));
      const snap = await getDocs(q);
      setEvents(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    };
    fetchEvents();

    return () => unsubscribe();
  }, [router]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedEvent) return alert("Оберіть івент!");
    setLoading(true);

    try {
      const eventName = events.find(e => e.id === selectedEvent)?.name;

      await addDoc(collection(db, "applications"), {
        ...formData,
        userId: user.uid,
        email: user.email,
        eventId: selectedEvent,
        eventName: eventName,
        role: role,
        status: "under_review",
        createdAt: Timestamp.now(),
      });
      
      alert("Заявка успішно відправлена! 🎉");
      router.push("/dashboard");
    } catch (error) {
      console.error("Помилка:", error);
      alert("Помилка: " + error.message);
    }
    setLoading(false);
  };

  if (!user) return <p style={{color: "white", textAlign: "center", marginTop: "50px"}}>Завантаження...</p>;

  return (
    // 👇 ГОЛОВНИЙ КОНТЕЙНЕР: ТЕМНИЙ ФОН
    <div style={{ 
      maxWidth: "700px", 
      margin: "50px auto", 
      padding: "40px", 
      background: "#16213e", /* Темно-синій фон з палітри логотипу */
      borderRadius: "20px", 
      boxShadow: "0 10px 40px rgba(0,0,0,0.5)",
      border: "1px solid rgba(255,255,255,0.1)",
      color: "white"
    }}>
      <h1 style={{textAlign: "center", color: "#f1c40f", marginBottom: "30px"}}>📝 Подача заявки</h1>

      {/* БЛОК 1: ВИБІР ІВЕНТУ */}
      <div style={{ 
        marginBottom: "25px", 
        padding: "20px", 
        background: "rgba(255,255,255,0.05)", /* Напівпрозорий фон */
        borderRadius: "10px", 
        border: "1px solid #f1c40f" /* Жовта рамка */
      }}>
        <label style={{ fontWeight: "bold", display: "block", marginBottom: "10px", color: "#f1c40f" }}>1. Оберіть фестиваль:</label>
        {events.length === 0 ? (
          <p style={{ color: "#e74c3c" }}>Наразі немає відкритих фестивалів для реєстрації.</p>
        ) : (
          <select 
            value={selectedEvent} 
            onChange={(e) => setSelectedEvent(e.target.value)} 
            style={{ width: "100%", padding: "12px", border: "1px solid #555", borderRadius: "5px", background: "#0f0c29", color: "white" }}
            required
          >
            <option value="">-- Оберіть зі списку --</option>
            {events.map(ev => <option key={ev.id} value={ev.id}>{ev.name}</option>)}
          </select>
        )}
      </div>

      {/* БЛОК 2: ВИБІР РОЛІ */}
      {selectedEvent && (
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
          
          <label style={{ fontWeight: "bold", color: "#f1c40f" }}>2. Хто ви?</label>
          <div style={{ display: "flex", gap: "15px", marginBottom: "15px" }}>
            <button type="button" 
              onClick={() => setRole("cosplayer")}
              style={{ 
                flex: 1, padding: "12px", 
                background: role === "cosplayer" ? "#6c5ce7" : "rgba(255,255,255,0.1)", 
                color: "white", 
                border: role === "cosplayer" ? "2px solid #a29bfe" : "1px solid #555", 
                borderRadius: "10px" 
              }}>
              🎭 Косплеєр
            </button>
            <button type="button" 
              onClick={() => setRole("media")}
              style={{ 
                flex: 1, padding: "12px", 
                background: role === "media" ? "#e67e22" : "rgba(255,255,255,0.1)", 
                color: "white", 
                border: role === "media" ? "2px solid #f39c12" : "1px solid #555", 
                borderRadius: "10px" 
              }}>
              📸 Фотограф / Преса
            </button>
          </div>

          <label>Ваш Нікнейм / ПІБ:</label>
          <input name="participantName" onChange={handleChange} required placeholder="Введіть нікнейм..." />

          {/* --- ПОЛЯ ДЛЯ КОСПЛЕЄРА --- */}
          {role === "cosplayer" && (
            <>
              <h3 style={{ borderBottom: "1px solid #555", paddingBottom: "10px", marginTop: "20px", color: "#a29bfe" }}>Інфо про виступ</h3>
              
              <label>Персонаж:</label>
              <input name="characterName" placeholder="Ім'я персонажа" onChange={handleChange} required />
              
              <label>Фендом:</label>
              <input name="fandom" placeholder="Звідки персонаж" onChange={handleChange} required />
              
              <label>Категорія:</label>
              <select name="category" onChange={handleChange} required style={{ background: "#0f0c29", color: "white" }}>
                <option value="">Оберіть категорію...</option>
                <option value="Solo">Solo Defile</option>
                <option value="Duo">Duo Defile</option>
                <option value="Group">Group Defile</option>
                <option value="Creative">Creative Performance</option>
                <option value="CoverDance">Cover Dance</option>
              </select>

              <h4 style={{ margin: "20px 0 10px", color: "#a29bfe" }}>Посилання на матеріали:</h4>
              <input name="photoCostumeUrl" type="url" placeholder="📸 Фото костюма (Google Drive / Instagram)" onChange={handleChange} required />
              <input name="photoCharacterUrl" type="url" placeholder="🖼 Фото персонажа (Google Drive)" onChange={handleChange} required />
              <input name="musicUrl" type="url" placeholder="🎵 Музика (Google Drive / YouTube)" onChange={handleChange} required />
              <input name="scriptUrl" type="url" placeholder="📄 Сценарій (Google Docs)" onChange={handleChange} />
            </>
          )}

          {/* --- ПОЛЯ ДЛЯ МЕДІА --- */}
          {role === "media" && (
            <>
              <h3 style={{ borderBottom: "1px solid #555", paddingBottom: "10px", marginTop: "20px", color: "#e67e22" }}>Акредитація</h3>
              <select name="accreditationType" onChange={handleChange} required style={{ background: "#0f0c29", color: "white" }}>
                <option value="Photographer">Фотограф</option>
                <option value="Videographer">Відеограф</option>
                <option value="Press">Преса / Блогер</option>
                <option value="Guest">Спеціальний гість</option>
                <option value="Fair">Учасник ярмарку</option>
              </select>

              <input name="portfolioUrl" type="url" placeholder="📂 Посилання на портфоліо" onChange={handleChange} required />
              <input name="socialUrl" type="url" placeholder="📱 Instagram / TikTok" onChange={handleChange} required />
            </>
          )}

          <label style={{ marginTop: "15px" }}>Коментар до заявки:</label>
          <textarea name="comment" placeholder="Ваші побажання або уточнення..." onChange={handleChange} style={{ padding: "10px", height: "80px", background: "rgba(255,255,255,0.1)", color: "white", border: "1px solid #555" }} />

          <button type="submit" disabled={loading} style={{ 
            marginTop: "20px", 
            padding: "15px", 
            background: "linear-gradient(45deg, #f1c40f, #e67e22)", /* Градієнт з логотипу */
            color: "#1a1a2e", 
            fontWeight: "bold",
            fontSize: "1.2rem",
            boxShadow: "0 5px 15px rgba(241, 196, 15, 0.4)"
          }}>
            {loading ? "Відправка..." : "Надіслати заявку 🚀"}
          </button>
        </form>
      )}
    </div>
  );
}