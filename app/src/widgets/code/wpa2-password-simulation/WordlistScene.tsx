import { useEffect, useState } from 'react'
import { MetricsDisplay } from '../../../components/widget'
import type { SecurityMode } from './exchange'

const WORDLIST = [
  'password', 'letmein123', 'sunshine', 'classroom', 'welcome1', 'schoolwifi',
  'football', 'qwerty123', 'changeme', 'iloveyou', 'starfish', 'password123',
]
export const EXAMPLE_MATCH = 'classroom'
export const EXAMPLE_MISS = 'orbit-teacup-drum'
const GUESSES_PER_SECOND = 1_000

function formatDuration(seconds: number) {
  if (seconds < 60) return `${seconds.toLocaleString(undefined, { maximumFractionDigits: 1 })} sec`
  if (seconds < 3_600) return `${(seconds / 60).toFixed(1)} min`
  if (seconds < 86_400) return `${(seconds / 3_600).toFixed(1)} hr`
  return `${(seconds / 86_400).toLocaleString(undefined, { maximumFractionDigits: 1 })} days`
}

function SearchComparison() {
  const [length, setLength] = useState(8)
  const [alphabet, setAlphabet] = useState(26)
  const combinations = alphabet ** length

  return (
    <section className="wifi-comparison" aria-label="Exhaustive search estimate">
      <p><strong>Exhaustive search</strong>, also called brute force, tries every combination in a defined set. Every extra character multiplies the number of combinations.</p>
      <div className="wifi-comparison__fields">
        <div>
          <label className="label" htmlFor="wifi-characters">Characters to choose from</label>
          <select className="select" id="wifi-characters" value={alphabet} onChange={event => setAlphabet(Number(event.target.value))}>
            <option value={10}>Digits (0–9)</option>
            <option value={26}>Lowercase letters (a–z)</option>
          </select>
        </div>
        <div>
          <label className="label" htmlFor="wifi-length">Passphrase length</label>
          <select className="select" id="wifi-length" value={length} onChange={event => setLength(Number(event.target.value))}>
            {[8, 9, 10].map(value => <option key={value} value={value}>{value} characters</option>)}
          </select>
        </div>
      </div>
      <div role="status">
        <MetricsDisplay metrics={[
          { label: 'Wordlist entries', value: WORDLIST.length },
          { label: 'All combinations', value: combinations.toLocaleString() },
          { label: 'Time to try them all', value: formatDuration(combinations / GUESSES_PER_SECOND) },
        ]} />
      </div>
      <p className="helper-text">This example assumes 1,000 offline guesses per second. It estimates the selected search space, independent of your fictional passphrase.</p>
    </section>
  )
}

export default function WordlistScene({ mode, passphrase, recorded }: {
  mode: SecurityMode
  passphrase: string
  recorded: string[]
}) {
  const [index, setIndex] = useState<number | null>(null)
  const [paused, setPaused] = useState(false)
  // The model compares fictional strings without processing wireless frames or keys.
  const match = mode === 'WPA2' ? WORDLIST.indexOf(passphrase) : -1
  const guesses = match === -1 ? WORDLIST.length : match + 1
  const running = index !== null && index < guesses
  const finished = index === guesses
  const checked = index ?? 0
  const result = match === -1
    ? 'No match in this wordlist. A different list may give a different result.'
    : `Match found after ${guesses} ${guesses === 1 ? 'guess' : 'guesses'}.`

  useEffect(() => {
    if (!running || paused || index === null) return
    const timer = window.setTimeout(() => setIndex(index + 1), 470)
    return () => window.clearTimeout(timer)
  }, [index, paused, running])

  function start() {
    setPaused(false)
    setIndex(window.matchMedia('(prefers-reduced-motion: reduce)').matches ? guesses : 0)
  }

  return (
    <>
      <p>A <strong>wordlist attack</strong> tries passwords from a prepared list. An offline check happens on the observer’s device using only saved data.</p>
      <div className="wifi-stage wifi-wordlist-stage">
        <div className="wifi-checker">
          <div className="wifi-checker__head">
            <strong>{mode}-Personal capture</strong>
            <span>{recorded.length} saved frames</span>
          </div>
          <ul className="wifi-capture__cards" aria-label="Captured frames">
            {recorded.map(id => <li key={id} className="wifi-packet">{id}</li>)}
          </ul>
          <p>{mode === 'WPA2'
            ? 'The saved exchange provides evidence for testing guesses. The model checker uses your fictional passphrase to illustrate the results.'
            : 'SAE uses fresh private information from each device. A passive recording of SAE and the four-way handshake gives the observer no way to verify this wordlist offline.'}</p>
        </div>
        {mode === 'WPA2' ? (
          <>
            <div className="wifi-checker wifi-verifier" data-paused={paused}>
              <strong>Offline verifier</strong>
              <div className="wifi-verifier__candidate">
                {running && index !== null
                  ? <code key={index} className="wifi-guess-token">{WORDLIST[index]}</code>
                  : <span>{finished ? 'Wordlist finished' : 'Ready for a candidate'}</span>}
              </div>
              <p role="status">{finished ? result : `${checked} of ${WORDLIST.length} candidates checked.`}</p>
            </div>
            <div className="wifi-actions__buttons">
              <button className="btn" type="button" onClick={running ? () => setPaused(!paused) : start}>
                {running ? (paused ? 'Resume wordlist' : 'Pause wordlist') : finished ? 'Replay wordlist' : 'Run wordlist'}
              </button>
              {running && <button className="btn btn--outline" type="button" onClick={() => setIndex(guesses)}>Show result</button>}
            </div>
          </>
        ) : <p className="wifi-result"><strong>Offline guesses checked: 0.</strong> Testing a candidate against SAE requires a fresh interaction with a participant.</p>}
        <ol className="wifi-guesses" aria-label="Built-in wordlist">
          {WORDLIST.map((word, wordIndex) => (
            <li key={word} data-current={running && wordIndex === index} data-match={finished && wordIndex === match}>
              <code>{word}</code>
              {wordIndex < checked
                ? <span>{wordIndex === match ? 'Match' : 'No match'}</span>
                : running && wordIndex === index && <span key={index} className={paused ? undefined : 'wifi-enter'}>{paused ? 'Paused' : 'Checking…'}</span>}
            </li>
          ))}
        </ol>
      </div>
      <section className="wifi-comparison" aria-label="WPA2 and WPA3 comparison">
        <h3 className="h6">What changes with the same passphrase?</h3>
        <dl className="wifi-mode-summary">
          <div><dt>WPA2-Personal</dt><dd>A pre-shared key comes from the passphrase and network name. A suitable capture allows repeated offline guesses.</dd></div>
          <div><dt>WPA3-Personal</dt><dd>SAE produces a shared starting key for the connection. Guessing requires a protocol interaction for each attempt. Strong, unpredictable passphrases still matter.</dd></div>
        </dl>
        <p className="helper-text">This comparison uses WPA3-only mode. A connection that negotiates WPA2 on a mixed WPA2/WPA3 network can still expose a usable capture for offline guesses.</p>
      </section>
      {mode === 'WPA2' && <SearchComparison />}
    </>
  )
}
