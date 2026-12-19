import "./globals.css";

export const metadata = {
  title: "Paschim Bango college e-attendance",
  description: "College e-attendance administration dashboard",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
