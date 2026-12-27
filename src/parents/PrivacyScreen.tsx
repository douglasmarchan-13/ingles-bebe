import { useNavigate } from 'react-router'
import { LEGAL_LAST_UPDATED, PRIVACY_POLICY_VERSION, privacyPolicy } from '../content/legal.ts'
import styles from './parents.module.css'

/** Política de privacidad (el texto vive en src/content/legal.ts). */
export function PrivacyScreen() {
  const navigate = useNavigate()
  const isDraft = PRIVACY_POLICY_VERSION.includes('draft')
  return (
    <main className={styles.page}>
      <article className={`${styles.card} ${styles.prose}`}>
        <h1 className={styles.title}>Privacy Policy</h1>
        {isDraft && <p className={styles.notice}>Draft version. Not final.</p>}

        {privacyPolicy.map((section) => (
          <section key={section.heading}>
            <h2>{section.heading}</h2>
            {section.paragraphs.map((text) => (
              <p key={text}>{text}</p>
            ))}
          </section>
        ))}

        <p className={styles.muted}>
          Version {PRIVACY_POLICY_VERSION} · Last updated {LEGAL_LAST_UPDATED}
        </p>
        <button type="button" className={styles.secondary} onClick={() => navigate(-1)}>
          Back
        </button>
      </article>
    </main>
  )
}
