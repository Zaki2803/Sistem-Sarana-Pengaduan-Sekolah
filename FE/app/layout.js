import './globals.css';
import { Plus_Jakarta_Sans } from 'next/font/google';
const jakarta=Plus_Jakarta_Sans({subsets:['latin'],weight:['400','500','600','700'],display:'swap',variable:'--font-jakarta'});
export const metadata={title:'Sistem Pengaduan Sekolah'};
export default function RootLayout({children}){return <html lang="id" className={jakarta.variable}><body>{children}</body></html>}
