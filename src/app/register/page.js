"use client";
import { useState } from "react";
// Імпортуємо функції для створення користувача та запису в базу
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { useRouter } from "next/navigation";
// Імпортуємо наші налаштування Firebase. 
// ".." означає "вийти на рівень вгору". Ми виходимо двічі: з register -> app -> src.
import { auth, db } from "../../firebase";

export default function RegisterPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();

  const handleRegister = async (e) => {
    e.preventDefault(); // Щоб сторінка не перезавантажувалась
    setError(""); // Очищаємо старі помилки

    try {
      // 1. Створюємо користувача в Authentication (Email + Пароль)
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // 2. Записуємо додаткові дані про нього в Firestore (Базу даних)
      await setDoc(doc(db, "users", user.uid), {
        email: user.email,
        role: "user", // За замовчуванням всі - звичайні користувачі
        createdAt: new Date().toISOString()
      });

      alert("Успішна реєстрація! 🎉");
      router.push("/"); // Перекидаємо на головну сторінку
    } catch (err) {
      console.error(err);
      setError("Помилка: " + err.message);
    }
  };

  return (
    <div style={{ maxWidth: "400px", margin: "50px auto", textAlign: "center", fontFamily: "sans-serif" }}>
      <h2>Реєстрація 📝</h2>
      
      {error && <p style={{ color: "red" }}>{error}</p>}

      <form onSubmit={handleRegister} style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
        <input 
          type="email" 
          placeholder="Ваш Email" 
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          style={{ padding: "10px", fontSize: "16px" }}
        />
        
        <input 
          type="password" 
          placeholder="Придумайте пароль (мін. 6 символів)" 
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          style={{ padding: "10px", fontSize: "16px" }}
        />

        <button 
          type="submit" 
          style={{ 
            padding: "12px", 
            fontSize: "16px", 
            backgroundColor: "#0070f3", 
            color: "white", 
            border: "none", 
            cursor: "pointer",
            borderRadius: "5px"
          }}
        >
          Зареєструватися
        </button>
      </form>
    </div>
  );
}