import "./globals.css";
import Navbar from "../components/navbar"; // Підключаємо наше меню

export const metadata = {
  title: "Cosplay Event System",
  description: "Система керування",
};

export default function RootLayout({ children }) {
  return (
    <html lang="uk">
      <body>
        <Navbar /> {/* Додали меню сюди */}
        {children}
      </body>
    </html>
  );
}