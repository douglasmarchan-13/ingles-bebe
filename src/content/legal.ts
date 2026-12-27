/**
 * Textos legales de Little Explorers, en un solo lugar: los usa la pantalla
 * /privacy de la app y `npm run legal:pages`, que genera las páginas públicas
 * de docs/ (Google Play pide una URL pública de la política y otra para pedir
 * el borrado de la cuenta).
 *
 * BORRADOR: antes de publicar debe revisarlo un profesional, y hay que
 * completar LEGAL_CONTACT_EMAIL y LEGAL_OWNER. `npm run android:release` no
 * deja empaquetar la app mientras falten o la versión diga "draft".
 */

/** Versión que el adulto acepta al crear la familia (queda registrada). */
export const PRIVACY_POLICY_VERSION = 'v1-draft'
export const LEGAL_LAST_UPDATED = '2026-12-26'
/** Correo público para dudas de privacidad y pedidos de borrado. */
export const LEGAL_CONTACT_EMAIL = ''
/** Quién es el responsable de la app (persona o empresa) y su país. */
export const LEGAL_OWNER = ''

export interface LegalSection {
  heading: string
  paragraphs: string[]
  /** Los párrafos son pasos a seguir (lista numerada). */
  steps?: boolean
}

const contact = () => LEGAL_CONTACT_EMAIL || '[contact email to be completed]'

export const privacyPolicy: LegalSection[] = [
  {
    heading: 'About this app',
    paragraphs: [
      'Little Explorers is an app that helps children aged 3 to 8 learn English through games. A parent or guardian sets it up and the child plays.',
      `This policy explains what information the app uses, why, and how you can delete it. The app is provided by ${LEGAL_OWNER || '[owner to be completed]'}.`,
    ],
  },
  {
    heading: 'Who creates the account',
    paragraphs: [
      'Only an adult (a parent or legal guardian) can create an account. Children never create an account and never type an email or a password.',
      'When creating a family, the adult confirms they are the parent or guardian and accepts this policy. We keep a record of that consent (date and policy version).',
    ],
  },
  {
    heading: 'What we collect about the adult',
    paragraphs: [
      'Your email address and a password. The password is stored only as a secure hash by our hosting provider; nobody can read it.',
    ],
  },
  {
    heading: 'What we collect about children',
    paragraphs: [
      'For each child profile: a nickname, an animal picture, and optionally a year of birth (to suggest the right level), a picture password (stored only as a secure hash) and a daily play time limit.',
      'Learning progress: lessons finished, stars, the words practiced and how well they are known, and when each play session starts and ends.',
      'We never ask for a child’s full name, photo, voice recording, location, contacts or any identifier used for advertising.',
    ],
  },
  {
    heading: 'Microphone and voice',
    paragraphs: [
      'Some games ask the child to say a word. The app asks the phone for permission to use the microphone, and the phone’s speech recognition service (on most Android phones, provided by Google) turns what the child says into text. The app only compares that text with the expected word.',
      'We do not record or store the audio, and we never send it to our servers. The phone’s speech service processes it under its provider’s own privacy terms. You can turn off the microphone permission at any time in the phone’s settings; the “Say it!” game needs it, and the other games work by tapping.',
      'The app’s voice uses the phone’s text-to-speech engine.',
    ],
  },
  {
    heading: 'How we use the information',
    paragraphs: [
      'Only to make the app work: saving progress so the child can continue where they left off, showing progress to the family, keeping it in sync across the family’s phones, applying the daily time limit and choosing which words to review.',
      'No ads. No in-app purchases. No analytics or tracking tools. No profiling. We never sell or share the information with anyone. Kids mode has no links to other apps or websites.',
    ],
  },
  {
    heading: 'Where it is stored',
    paragraphs: [
      'On the phone, so the child can play without internet, and on our servers, hosted by Supabase. Connections are encrypted (HTTPS).',
      'Each family’s information is kept separate by database rules: only the adults of that family can see or change it.',
    ],
  },
  {
    heading: 'How long we keep it, and how to delete it',
    paragraphs: [
      'We keep the information while the account exists.',
      'In the grown-ups area you can delete a child profile, which also deletes all of that child’s progress, or delete your account, which deletes your email and password, your family, every child profile and all their progress. Deletion is immediate and permanent.',
      `If you no longer have the app, write to ${contact()} from the account’s email address and we will delete everything within 30 days.`,
    ],
  },
  {
    heading: 'Your rights',
    paragraphs: [
      'You can see your child’s information in the progress report, correct it by editing the profile, and delete it at any time. You can withdraw your consent by deleting your account.',
    ],
  },
  {
    heading: 'Changes to this policy',
    paragraphs: [
      'If this policy changes, we will update the date below and, for important changes, ask for your consent again in the app.',
    ],
  },
  {
    heading: 'Contact',
    paragraphs: [`Questions about privacy: ${contact()}.`],
  },
]

/** Página para la URL de "borrar cuenta" que exige Google Play. */
export const deleteAccountPage: LegalSection[] = [
  {
    heading: 'Delete your account from the app',
    steps: true,
    paragraphs: [
      'Open Little Explorers, tap the key button (Grown-ups) and sign in.',
      'Solve the grown-ups question, scroll down to "Delete account" and tap "Delete everything…".',
      'Type DELETE and tap "Delete forever".',
    ],
  },
  {
    heading: 'What is deleted',
    paragraphs: [
      'Your account (email and password), your family, every child profile and all their progress, on our servers and on that phone. Deletion is immediate and permanent. We keep nothing.',
      'To delete only one child, open that child’s profile in the grown-ups area and tap "Delete this profile".',
    ],
  },
  {
    heading: 'If you no longer have the app',
    paragraphs: [
      `Write to ${contact()} from the email address of the account, with the subject "Delete my account". We will delete everything within 30 days and confirm by email.`,
    ],
  },
]
