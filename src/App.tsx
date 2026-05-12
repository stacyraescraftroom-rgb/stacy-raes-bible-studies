import React, { useEffect, useMemo, useState } from "react";
import "./App.css";

type Lesson = {
  id: number;
  studyId: number;
  week: number;
  title: string;
  scripture: string;
  prayer: string;
  teaching: string;
  wordStudy: string;
  reflection: string;
  discussion: string;
  closingPrayer: string;
  fullTeaching?: string;
  personalApplication?: string;
  memoryVerse?: string;
};

type Study = {
  id: number;
  title: string;
  subtitle: string;
  theme: string;
  status: "Draft" | "Published";
  description: string;
  lessons: Lesson[];
};

type StudyRow = Omit<Study, "lessons">;

const GOOGLE_APPS_SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbwT7CbRmVp27SRmVG1cuDjMvhIfuJiyLYU2wdUbzJs8mZjw2F0B6z9T9iJrcH9HBg8B/exec";

const fallbackStudies: Study[] = [
  {
    id: 1,
    title: "A Journey of Inner Healing Through Jesus",
    subtitle:
      "An 8-week journey toward healing, restoration, forgiveness, and wholeness in Christ",
    theme: "Healing Grace",
    status: "Published",
    description:
      "A gentle, Scripture-rooted Bible study that invites you to bring the wounded, weary, and hidden places of your heart to Jesus.",
    lessons: []
  }
];

function normalizeStatus(status: string): "Draft" | "Published" {
  return status.toLowerCase() === "published" ? "Published" : "Draft";
}

async function loadStudiesFromGoogleSheets(): Promise<Study[]> {
  const response = await fetch(GOOGLE_APPS_SCRIPT_URL);

  if (!response.ok) {
    throw new Error("Could not load the Bible study database.");
  }

  const data = await response.json();
  const studyRows = data.studies || [];
  const lessonRows = data.lessons || [];

  const studiesFromSheet: StudyRow[] = studyRows.map(
    (row: Record<string, string | number>) => ({
      id: Number(row.id),
      title: String(row.title || "Untitled Study"),
      subtitle: String(row.subtitle || ""),
      theme: String(row.theme || "Bible Study"),
      status: normalizeStatus(String(row.status || "Draft")),
      description: String(row.description || "")
    })
  );

  const lessonsFromSheet: Lesson[] = lessonRows.map(
    (row: Record<string, string | number>) => ({
      id: Number(row.id),
      studyId: Number(row.studyId),
      week: Number(row.week),
      title: String(row.title || "Untitled Lesson"),
      scripture: String(row.scripture || ""),
      prayer: String(row.prayer || ""),
      teaching: String(row.teaching || ""),
      wordStudy: String(row.wordStudy || ""),
      reflection: String(row.reflection || ""),
      discussion: String(row.discussion || ""),
      closingPrayer: String(row.closingPrayer || ""),
      fullTeaching: String(row.fullTeaching || ""),
      personalApplication: String(row.personalApplication || ""),
      memoryVerse: String(row.memoryVerse || "")
    })
  );

  return studiesFromSheet
    .filter((study) => study.status === "Published")
    .map((study) => ({
      ...study,
      lessons: lessonsFromSheet
        .filter((lesson) => lesson.studyId === study.id)
        .sort((a, b) => a.week - b.week)
    }));
}

function App() {
  const [studies, setStudies] = useState<Study[]>(fallbackStudies);
  const [selectedStudyId, setSelectedStudyId] = useState<number | null>(null);
  const [selectedLessonId, setSelectedLessonId] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        setLoadError("");
        const googleSheetStudies = await loadStudiesFromGoogleSheets();
        setStudies(googleSheetStudies.length > 0 ? googleSheetStudies : fallbackStudies);
      } catch (error) {
        setLoadError(
          error instanceof Error ? error.message : "Could not load Bible studies."
        );
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  const selectedStudy =
    studies.find((study) => study.id === selectedStudyId) || null;

  const selectedLesson =
    selectedStudy?.lessons.find((lesson) => lesson.id === selectedLessonId) ||
    null;

  const filteredStudies = useMemo(() => {
    const term = search.toLowerCase();

    return studies.filter(
      (study) =>
        study.title.toLowerCase().includes(term) ||
        study.subtitle.toLowerCase().includes(term) ||
        study.description.toLowerCase().includes(term)
    );
  }, [studies, search]);

  function openStudy(studyId: number) {
    setSelectedStudyId(studyId);
    setSelectedLessonId(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function openLesson(lessonId: number) {
    setSelectedLessonId(lessonId);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function goHome() {
    setSelectedStudyId(null);
    setSelectedLessonId(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function goBackToStudy() {
    setSelectedLessonId(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <main className="app">
      <section className="hero polished-hero">
        <div className="hero-flower">✿</div>
        <p className="eyebrow">Scripture • Reflection • Prayer</p>
        <h1>Stacy Rae&apos;s Bible Studies</h1>
        <p>
          Gentle, Scripture-rooted studies created to help you slow down, open
          God&apos;s Word, and walk with Jesus through healing, peace, courage,
          and spiritual growth.
        </p>

        <div className="hero-actions">
          <button className="primary" onClick={goHome}>
            View Bible Studies
          </button>
          <a className="soft-link" href="#how-to-use">
            How to Use These Studies
          </a>
        </div>

        <div className="stats">
          <div>
            <strong>{studies.length}</strong>
            <span>Studies</span>
          </div>
          <div>
            <strong>
              {studies.reduce((total, study) => total + study.lessons.length, 0)}
            </strong>
            <span>Lessons</span>
          </div>
          <div>
            <strong>Free</strong>
            <span>To Read</span>
          </div>
        </div>

        {loading && <p className="notice">Loading Bible studies...</p>}
        {loadError && <p className="notice error">{loadError}</p>}
      </section>

      {!selectedStudy && (
        <section id="how-to-use" className="intro-panels">
          <article className="intro-card">
            <span>01</span>
            <h3>Choose a Study</h3>
            <p>
              Pick the Bible study that meets you where you are right now —
              healing, peace, courage, or spiritual growth.
            </p>
          </article>

          <article className="intro-card">
            <span>02</span>
            <h3>Go Week by Week</h3>
            <p>
              Move slowly through each lesson with Scripture, prayer, teaching,
              word study, and reflection.
            </p>
          </article>

          <article className="intro-card">
            <span>03</span>
            <h3>Bring a Journal</h3>
            <p>
              Use your own notebook to answer prompts, write prayers, and notice
              what the Lord is showing you.
            </p>
          </article>
        </section>
      )}

      <nav className="tabs">
        <button onClick={goHome} className={!selectedStudyId ? "active" : ""}>
          Study Library
        </button>

        {selectedStudy && (
          <button
            onClick={goBackToStudy}
            className={!selectedLessonId ? "active" : ""}
          >
            {selectedStudy.title}
          </button>
        )}

        {selectedLesson && (
          <button className="active">Week {selectedLesson.week}</button>
        )}
      </nav>

      {!selectedStudy && (
        <section className="library-page">
          <div className="welcome-card polished-welcome">
            <p className="eyebrow">Welcome, sweet friend</p>
            <h2>Choose a Bible study and begin at your own pace.</h2>
            <p>
              Each study is designed to feel like a peaceful place to breathe,
              open Scripture, pray honestly, and let God meet you right in the
              middle of real life.
            </p>
          </div>

          <input
            className="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search Bible studies..."
          />

          <div className="study-grid public-grid">
            {filteredStudies.map((study) => (
              <article key={study.id} className="study-card public-card">
                <span className="badge">{study.theme}</span>
                <h2>{study.title}</h2>
                <p className="subtitle">{study.subtitle}</p>
                <p>{study.description}</p>

                <div className="card-footer">
                  <small>{study.lessons.length} lessons</small>
                  <button className="primary" onClick={() => openStudy(study.id)}>
                    Start Study
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {selectedStudy && !selectedLesson && (
        <section className="study-page">
          <button className="back-button" onClick={goHome}>
            ← Back to Study Library
          </button>

          <div className="reader-cover study-cover">
            <p className="eyebrow">{selectedStudy.theme}</p>
            <h1>{selectedStudy.title}</h1>
            <p>{selectedStudy.description}</p>
          </div>

          <div className="lesson-menu">
            {selectedStudy.lessons.length === 0 && (
              <p className="empty">Lessons are being added. Check back soon.</p>
            )}

            {selectedStudy.lessons.map((lesson) => (
              <button
                className="lesson-tile"
                key={lesson.id}
                onClick={() => openLesson(lesson.id)}
              >
                <span>Week {lesson.week}</span>
                <strong>{lesson.title}</strong>
                <small>{lesson.scripture}</small>
              </button>
            ))}
          </div>
        </section>
      )}

      {selectedStudy && selectedLesson && (
        <section className="reader">
          <button className="back-button" onClick={goBackToStudy}>
            ← Back to {selectedStudy.title}
          </button>

          <article className="lesson-preview single-lesson">
            <p className="eyebrow">
              {selectedStudy.title} • Week {selectedLesson.week}
            </p>

            <h2>{selectedLesson.title}</h2>

            <div className="lesson-section scripture-box">
              <h3>Scripture Reading</h3>
              <p>{selectedLesson.scripture}</p>
            </div>

            <div className="lesson-section">
              <h3>Opening Prayer</h3>
              <p>{selectedLesson.prayer}</p>
            </div>

            <div className="lesson-section">
              <h3>Teaching</h3>
              <p>{selectedLesson.fullTeaching || selectedLesson.teaching}</p>
            </div>

            <div className="lesson-section word-study-box">
              <h3>Word Study</h3>
              <p>{selectedLesson.wordStudy}</p>
            </div>

            {selectedLesson.personalApplication && (
              <div className="lesson-section word-study-box">
                <h3>Personal Application</h3>
                <p>{selectedLesson.personalApplication}</p>
              </div>
            )}

            {selectedLesson.memoryVerse && (
              <div className="lesson-section scripture-box">
                <h3>Memory Verse</h3>
                <p>{selectedLesson.memoryVerse}</p>
              </div>
            )}

            <div className="callout">
              <h3>Personal Reflection</h3>
              <p>{selectedLesson.reflection}</p>
              <p className="journal-note">
                Use your journal or notebook to write your response.
              </p>
            </div>

            <div className="callout gold">
              <h3>Discussion Question</h3>
              <p>{selectedLesson.discussion}</p>
            </div>

            <div className="lesson-section">
              <h3>Closing Prayer</h3>
              <p>{selectedLesson.closingPrayer}</p>
            </div>
          </article>
        </section>
      )}

      <footer className="site-footer">
        <div>
          <p className="footer-brand">Stacy Rae&apos;s Bible Studies</p>
          <p>
            Created with love to help you walk slowly with Jesus through
            Scripture, prayer, and reflection.
          </p>
        </div>

        <div className="footer-note">
          <p>Use these studies with your Bible, a quiet moment, and a journal nearby.</p>
          <p className="tiny-footer">© {new Date().getFullYear()} Stacy Rae</p>
        </div>
      </footer>
    </main>
  );
}

export default App;