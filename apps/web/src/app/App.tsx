import { CreateJobForm, JobDetailsPanel, JobsList } from '../features/jobs/ui';

export function App() {
  return (
    <main className="app-shell">
      <header className="app-shell__header">
        <div>
          <p className="app-shell__eyebrow">URL Checker</p>
          <h1 className="app-shell__title">Панель проверки URL</h1>
        </div>
      </header>

      <section className="app-shell__workspace" aria-label="Рабочая область">
        <div className="app-shell__sidebar">
          <CreateJobForm />
          <JobsList />
        </div>

        <div className="app-shell__content">
          <JobDetailsPanel />
        </div>
      </section>
    </main>
  );
}
