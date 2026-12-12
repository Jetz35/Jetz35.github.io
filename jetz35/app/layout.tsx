import "./globals.css";

export const metadata = {
  title: "Jetz35 — Projects & About",
  description: "Create balanced groups or present Bible verses in Chinese and English. Personal projects by Jetz35.",
  icons: {icon:"/cat.svg"},
};

export default function Layout({children}: {children:React.ReactNode}) {
  return <html lang="en"><body>{children}</body></html>;
}
