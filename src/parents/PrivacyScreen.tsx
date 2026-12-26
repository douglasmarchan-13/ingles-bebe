import { useNavigate } from 'react-router'
import { PRIVACY_POLICY_VERSION } from '../data/family.ts'
import styles from './parents.module.css'

/**
 * BORRADOR de la política de privacidad. Antes de publicar en Google Play debe
 * revisarla un profesional y completarse con el responsable legal y el país.
 */
export function PrivacyScreen() {
  const navigate = useNavigate()
  return (
    <main className={styles.page}>
      <article className={`${styles.card} ${styles.prose}`}>
        <h1 className={styles.title}>Privacy Policy</h1>
        <p className={styles.notice}>Draft version {PRIVACY_POLICY_VERSION}. Not final.</p>

        <h2>Who can create an account</h2>
        <p>
          Only adults (parents, legal guardians or teachers) create accounts. Children never create an account
          and never type an email or a password.
        </p>

        <h2>What we collect about children</h2>
        <p>
          A nickname, an animal picture and, optionally, a year of birth. We also store learning progress:
          lessons finished, stars, stickers and words practiced, plus how long each play session lasts.
        </p>
        <p>
          We never ask for a child&apos;s full name, photo, location, contacts or any other personal data.
        </p>

        <h2>Microphone</h2>
        <p>
          Some games ask the child to say a word. Speech is used only to check the word: we never record,
          store or share it. Recognition runs on the phone when possible; on some phones the device&apos;s
          speech service may process the audio.
        </p>

        <h2>What we never do</h2>
        <p>
          No ads. No in-app purchases for children. No selling or sharing of data. No links to other apps or
          sites in kids mode.
        </p>

        <h2>Your rights</h2>
        <p>
          You can edit or remove any child profile at any time, and delete your family with all its data from
          the grown-ups area. Deletion is permanent.
        </p>

        <h2>Contact</h2>
        <p>To be completed before publishing.</p>

        <button type="button" className={styles.secondary} onClick={() => navigate(-1)}>
          Back
        </button>
      </article>
    </main>
  )
}
