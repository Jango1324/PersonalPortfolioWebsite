import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { profile } from '../data/profile';
import { experience } from '../data/experience';
import { projects } from '../data/projects';
import { skillGroups, certifications } from '../data/skills';
import { credits } from '../data/credits';
import { useDocumentMeta } from '../app/useDocumentMeta';
import styles from './ResumePage.module.css';

const RESUME_PDF_HREF = '/Zhangir_Meirbek_Resume.pdf';

interface EntryProps {
  title: string;
  subtitle?: string;
  meta: string;
  bullets: string[];
  stack?: string[];
  links?: ReactNode;
}

function LinkLine({ links }: { links?: { github?: string; demo?: string } }) {
  if (!links || (!links.github && !links.demo)) return null;
  const { github, demo } = links;
  return (
    <p className={styles.stackLine}>
      {github && (
        <a href={github} target="_blank" rel="noreferrer">
          {github.replace('https://', '')}
        </a>
      )}
      {github && demo && ' · '}
      {demo && (
        <a href={demo} target="_blank" rel="noreferrer">
          {demo.replace('https://', '')}
        </a>
      )}
    </p>
  );
}

function Entry({ title, subtitle, meta, bullets, stack, links }: EntryProps) {
  return (
    <article className={styles.entry}>
      <div className={styles.entryHead}>
        <h3 className={styles.entryTitle}>
          {title}
          {subtitle ? <span className={styles.entrySubtitle}> · {subtitle}</span> : null}
        </h3>
        <p className={styles.entryMeta}>{meta}</p>
      </div>
      <ul className={styles.bullets}>
        {bullets.map((bullet) => (
          <li key={bullet}>{bullet}</li>
        ))}
      </ul>
      {stack && stack.length > 0 && <p className={styles.stackLine}>{stack.join(' · ')}</p>}
      {links}
    </article>
  );
}

const researchProjects = projects.filter((p) => p.research);
const softwareProjects = projects.filter((p) => p.category === 'software' && !p.research);
const hardwareProjects = projects.filter((p) => p.category === 'hardware');

export default function ResumePage() {
  useDocumentMeta({
    title: `${profile.name} — Résumé`,
    description: `${profile.bio} ${profile.openTo}.`,
    path: '/resume',
  });

  return (
    <main className={styles.page}>
      <Link to="/" className={styles.backLink}>
        &larr; Back to the PC
      </Link>

      <header className={styles.header}>
        <h1 className={styles.name}>{profile.name}</h1>
        <p className={styles.meta}>
          {profile.location} · {profile.degree} · {profile.openTo}
        </p>
        <ul className={styles.contactList}>
          <li>
            <a href={`mailto:${profile.email}`}>{profile.email}</a>
          </li>
          <li>
            <a href={profile.github} target="_blank" rel="noreferrer">
              {profile.github.replace('https://', '')}
            </a>
          </li>
          <li>
            <a href={profile.linkedin} target="_blank" rel="noreferrer">
              {profile.linkedin.replace('https://', '')}
            </a>
          </li>
        </ul>
        <a className={styles.downloadButton} href={RESUME_PDF_HREF} download>
          Download PDF
        </a>
      </header>

      <section aria-labelledby="experience-heading" className={styles.section}>
        <h2 id="experience-heading">Experience</h2>
        {experience.map((exp) => (
          <Entry
            key={exp.company}
            title={exp.role}
            subtitle={exp.company}
            meta={`${exp.location} · ${exp.dates}`}
            bullets={exp.bullets}
            stack={exp.stack}
            links={
              exp.link ? (
                <p className={styles.stackLine}>
                  <a href={exp.link} target="_blank" rel="noreferrer">
                    {exp.link.replace('https://', '')}
                  </a>
                </p>
              ) : undefined
            }
          />
        ))}
      </section>

      {researchProjects.length > 0 && (
        <section aria-labelledby="research-heading" className={styles.section}>
          <h2 id="research-heading">Research</h2>
          {researchProjects.map((p) => (
            <Entry
              key={p.slug}
              title={p.title}
              meta={[p.location, p.dates].filter(Boolean).join(' · ')}
              bullets={p.bullets}
              stack={p.stack}
              links={<LinkLine links={p.links} />}
            />
          ))}
        </section>
      )}

      <section aria-labelledby="software-heading" className={styles.section}>
        <h2 id="software-heading">Projects — Software</h2>
        {softwareProjects.map((p) => (
          <Entry
            key={p.slug}
            title={p.title}
            meta={[p.location, p.dates].filter(Boolean).join(' · ')}
            bullets={p.bullets}
            stack={p.stack}
            links={<LinkLine links={p.links} />}
          />
        ))}
      </section>

      <section aria-labelledby="hardware-heading" className={styles.section}>
        <h2 id="hardware-heading">Projects — Hardware &amp; Engineering</h2>
        {hardwareProjects.map((p) => (
          <Entry
            key={p.slug}
            title={p.title}
            meta={[p.location, p.dates].filter(Boolean).join(' · ')}
            bullets={p.bullets}
            stack={p.stack}
            links={<LinkLine links={p.links} />}
          />
        ))}
      </section>

      <section aria-labelledby="skills-heading" className={styles.section}>
        <h2 id="skills-heading">Skills</h2>
        <dl className={styles.skillGroups}>
          {skillGroups.map((group) => (
            <div key={group.label} className={styles.skillGroup}>
              <dt>{group.label}</dt>
              <dd>{group.items.join(', ')}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="education-heading" className={styles.section}>
        <h2 id="education-heading">Education</h2>
        <article className={styles.entry}>
          <h3 className={styles.entryTitle}>{profile.degree}</h3>
          <p className={styles.entryMeta}>{profile.location}</p>
        </article>
      </section>

      <section aria-labelledby="certifications-heading" className={styles.section}>
        <h2 id="certifications-heading">Certifications</h2>
        <ul className={styles.certList}>
          {certifications.map((cert) => (
            <li key={cert.name}>
              {cert.name} — <span className={styles.entryMeta}>{cert.issuer}</span>
            </li>
          ))}
        </ul>
      </section>

      <footer className={styles.footer}>
        <a className={styles.downloadButton} href={RESUME_PDF_HREF} download>
          Download PDF
        </a>
        <details className={styles.credits}>
          <summary>Credits</summary>
          <ul>
            {credits.map((credit) => (
              <li key={credit.title}>
                <a href={credit.sourceUrl} target="_blank" rel="noreferrer">
                  {credit.title}
                </a>{' '}
                — {credit.author} ({credit.licence})
              </li>
            ))}
          </ul>
        </details>
      </footer>
    </main>
  );
}
