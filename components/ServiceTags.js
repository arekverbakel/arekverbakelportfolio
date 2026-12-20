import styles from "./ServiceTags.module.css";

/** Diensten op de projectpagina's: elke dienst in een eigen, lichter grijs blokje. */
export default function ServiceTags({ items }) {
  return (
    <ul className={styles.tags} data-intro="value">
      {items.map((item) => (
        <li key={item} className={styles.tag}>
          {item}
        </li>
      ))}
    </ul>
  );
}
