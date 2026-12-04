import { PageHero } from '../components/PageHero'
import { COMPARE } from '../content'
import { useReveal } from '../lib/motion'
import { NextChapter } from './HowItWorks'

export function Compare() {
  const root = useReveal<HTMLDivElement>()
  return (
    <div className="landing" ref={root}>
      <PageHero chapter="SIDE B1 · COMPARE" tc="00:03:00:00" title="How Rewind compares">
        The other ways people try to find what they saw earlier, side by side.
      </PageHero>

      <section className="band">
        <div className="wrap reveal">
          <div className="scroll">
            <table className="compare">
              <thead>
                <tr><td /><th scope="col">Microsoft Recall</th><th scope="col">Browser history</th><th scope="col">Screenshots</th><th scope="col" className="us-head">Rewind</th></tr>
              </thead>
              <tbody>
                {COMPARE.map(([feature, ...cells]) => (
                  <tr key={feature}>
                    <th scope="row">{feature}</th>
                    {cells.map((c, i) => (
                      <td key={i} className={i === 3 ? 'us' : ''}>
                        <span className={`verdict ${/^yes/i.test(c) ? 'yes' : /^no/i.test(c) ? 'no' : 'meh'}`}>{c}</span>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <NextChapter to="/pricing" label="Next: Pricing" />
    </div>
  )
}
