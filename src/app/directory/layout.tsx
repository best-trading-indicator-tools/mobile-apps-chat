import Link from "next/link";
import { SauceLogo } from "@/components/SauceLogo";
import styles from "./directory.module.css";

export default function DirectoryLayout({ children }: { children: React.ReactNode }) {
  return <div className={styles.shell}>
    <header className={styles.header}>
      <Link href="/" aria-label="GimmeTheSauce home"><SauceLogo compact /></Link>
      <nav aria-label="Directory navigation">
        <Link href="/directory#mentors">Mentors</Link>
        <Link href="/directory#connector">Research connector</Link>
      </nav>
    </header>
    <main className={styles.main}>{children}</main>
    <footer>
      <nav aria-label="Connector information" className={styles.footer}>
        <Link href="/directory#connector">Connector guide</Link>
        <Link href="/directory/privacy">Privacy</Link>
        <Link href="/directory/terms">Terms of use</Link>
        <Link href="/directory/support">Support</Link>
      </nav>
    </footer>
  </div>;
}
