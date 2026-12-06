import React from 'react';
import { GitBranch, ShieldCheck, ListChecks, Store, Boxes } from 'lucide-react';
import Artwork from './Artwork.jsx';
export default function Welcome({ enter, tryObjective }) {
  return (
    <div className="welcome">
      <header>
        <div className="brand">
          <img src="/mark.svg" alt="" />
          <strong>IntentFlow</strong>
        </div>
        <button className="secondary" onClick={enter}>
          Open workspace
        </button>
      </header>
      <main>
        <section className="hero">
          <div className="heroGrid" />
          <Artwork />
          <div className="herocopy">
            <span className="engine-label">INTENTFLOW</span>
            <h1>From intent to action.</h1>
            <p>
              Describe a shopping or business objective. IntentFlow finds a permitted workflow, asks
              for approval where needed, and verifies the result.
            </p>
            <button className="primary" onClick={enter}>
              Open intent workspace
            </button>
          </div>
        </section>
        <h2>How a workflow runs</h2>
        <div className="cards">
          {[
            [
              GitBranch,
              'Plan an objective',
              'The planner searches registered actions for the lowest-cost path to your goal.',
            ],
            [
              ShieldCheck,
              'Review changes',
              'Review affected records and confirm sensitive operations before they execute.',
            ],
            [
              ListChecks,
              'Verify the outcome',
              'Inspect real application changes, download reports and follow each action in the audit trail.',
            ],
          ].map(([Icon, h, p]) => (
            <section className="panel" key={h}>
              <Icon size={19} />
              <h3>{h}</h3>
              <p>{p}</p>
            </section>
          ))}
        </div>
        <div className="panel">
          <h2>One objective replaces a sequence of pages</h2>
          <p>
            Instead of browsing the catalog, filtering laptops, opening comparison tabs and updating
            a cart, ask “Compare three laptops under ₹60,000 and add the cheapest one to my cart.”
          </p>
          <p>
            Merchants can investigate payment failures, prepare inventory requests and generate
            reports from the same workspace.
          </p>
          <div className="actions">
            {['Find laptops under ₹60,000', 'Prepare this report using last month’s data.'].map(
              (text) => (
                <button key={text} className="secondary" onClick={() => tryObjective(text)}>
                  {text}
                </button>
              ),
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
