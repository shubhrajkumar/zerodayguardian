const ContactPage = () => {
  return (
    <div className="page-shell">
      <section className="container mx-auto px-4 py-10">
        <div className="mx-auto max-w-5xl space-y-6">
          <div className="cyber-card rounded-[28px] p-6 md:p-8">
            <p className="shell-command-chip">Trust Layer / Contact</p>
            <h1 className="mt-4 glow-text">Contact</h1>
            <p className="mt-4 max-w-3xl text-base leading-7 text-slate-300">
              Support is not available yet. There is no support inbox and no security reporting address today.
            </p>
          </div>

          <div className="cyber-card rounded-[24px] p-5 md:p-6">
            <h2 className="text-[var(--theme-text)]">Support is not available yet.</h2>
            <p className="mt-3 text-base leading-7 text-[var(--theme-text-muted)]">
              This page will list a real support channel once one exists. No email address is shown here
              because no inbox is being monitored.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ContactPage;
