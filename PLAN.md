# WPA2 Password Security Simulation — Working Plan

## Status

Discussion draft. The audience and format are agreed; the exact interactions and visual treatment are still being refined. Implementation has not started.

## Core idea

Create a short, guided interactive widget in the existing classroom site for people with little or no background in networking or cryptography. Students observe a **fictional WPA2-Personal network**, collect a **pre-generated, simulated connection exchange**, and run an **offline password-guessing simulation** against it. Each step has one button, a short explanation in everyday language, and an animation that shows what changed. The lesson should show why a weak, predictable passphrase can be found while a strong passphrase makes the same approach impractical.

The interface must not access a wireless adapter, scan nearby networks, capture real traffic, ingest uploaded captures, or attempt to connect to a network. All network names, devices, exchange data, and candidate passwords are supplied by the module.

## Learning goals

By the end, students should be able to:

1. Describe the roles of the access point, client, passphrase, and connection exchange in a WPA2-Personal example.
2. Explain that observing an exchange enables *offline verification of guesses*; the passphrase is not simply visible in the exchange.
3. Compare dictionary guesses with exhaustive search, and estimate how the candidate space and guess rate affect time to success.
4. Explain why password length and unpredictability matter, and why a failed wordlist search only means the passphrase was absent from the tried candidates.
5. Identify the authorization boundary: only test networks and data you own or have explicit permission to use.

## Proposed button-by-button flow

Keep the access point, client, and observer visible throughout. Only the current action button is prominent; completed steps stay available for replay. Each button triggers a brief animation, then reveals one or two sentences explaining it.

| Step and button | Animation | Plain-language point |
| --- | --- | --- |
| 1. **Set a fictional password** | The learner types a password for the fictional router; it appears briefly at the router, then becomes hidden. | This is the secret the laptop knows. The widget should ask for an invented example, not a real password. |
| 2. **Show the network** | A fictional router and laptop appear; an observer is shown nearby. | The observer does not know the router's password. |
| 3. **Connect the laptop** | The laptop and router exchange a few labeled message cards. | They prove they share the same secret without displaying the password. Call this a *connection exchange* before introducing the term *handshake*. |
| 4. **Capture the exchange** | Copies of the message cards move to the observer's capture tray. The password stays hidden. | The observer records the exchange, not the password. This is simulated scenario data. |
| 5. **Try a guess** | One candidate password enters a local checker; the result appears as match or no match. | A guess can be checked against the recorded exchange without contacting the router again. |
| 6. **Run the wordlist** | The built-in list scrolls through the local checker; an attempt counter updates. On a match, the animation stops at the matching word. Otherwise, it reaches the end and reports that the password was not in this list. | A wordlist tries its entries in order. It cannot find a password it never tries. The animation is sped up for teaching. |
| 7. **Explore more guesses** | The learner can add a few common variations or inspect an illustrative larger search; the widget shows the enlarged candidate count and a labeled time estimate. | A broader search may cover more passwords but costs more time. No finite list guarantees success. |
| 8. **Wrap up** | The network and capture cards fade into a three-part recap: observe, guess, verify. | Ask the learner to explain why recording the exchange was not the same as learning the password. |

The widget should let the learner go back, replay an animation, and reset the scenario. Each step should remain understandable without waiting for motion to finish.

## Design and technical approach

- Build as a React/TypeScript lesson or widget within the existing Vite app; use established navigation and visual patterns when implementation begins.
- Use fixed or seeded fictional network and exchange visuals. The learner's invented password determines the local checker result. Keep it in browser memory only, clear it on reset or page close, and do not log, transmit, or persist it.
- Make the built-in wordlist visible or inspectable before the run. Include familiar weak examples so some inputs can match naturally. Do not silently insert the learner's password into the list to force a successful crack.
- Start with a conceptual animation of the WPA2 four-way handshake, using a small number of labeled message cards and optional detail for curious learners. Avoid showing the real protocol as a password sent over the air.
- Use a simplified, clearly labeled model for the guess checker in the first version. The visible lesson is the relationship between a recorded exchange, offline guesses, and password strength, not cryptographic implementation details.
- Keep search runs bounded so the page stays responsive. For large spaces, calculate and display estimates rather than iterating through candidates.
- Define an accessible path with keyboard controls, readable status text, reduced-motion behavior, and an alternative to relying on color alone.

## Feedback on the idea

The capture-then-guess sequence is a strong teaching hook because it separates two concepts students often conflate: obtaining evidence and finding a password. Letting students choose the fictional password gives the wordlist result a direct cause they control. The key teaching moment is that the list may run out without a match. The module should state its assumed guess rate and clearly label accelerated animations and estimates. Keep terms such as *handshake* and *brute force* subordinate to the visual explanation, and define them when first used.

## Questions to settle together

1. Should learners be offered a few suggested fictional passwords that demonstrate both a match and a miss, alongside the custom entry field?
2. Should the final check be one unscored question, a short quiz, or simply a recap?
3. Is the main emphasis password strength, the connection process, or both equally?
4. Roughly how long should one playthrough take: about three minutes or closer to ten?

## Next step

Agree on the remaining questions. Then turn this flow into a screen-by-screen specification with exact copy, animations, and assessment criteria before implementation.
