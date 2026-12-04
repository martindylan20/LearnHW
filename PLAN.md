# Wi-Fi Password Security Simulation

## Status

The Computer Science widget uses two scenes on the same page. Learners can replay the same fictional scenario in WPA2-Personal or WPA3-Personal mode.

## Core idea

The module is for learners with little or no networking or cryptography background. The first scene shows one continuous connection animation. The learner turns packet capture on at an observer, then initiates authentication from the client. Frames travel between the client and access point while the observer overhears and records the exchange. The second scene shows a fictional WPA2 wordlist check and explains why a passive WPA3 capture does not provide the same offline check.

Use accurate technical terminology, defining each term in short, accessible explanations when it first appears. Use only fictional data and a model checker. The learner's passphrase remains in page memory and is cleared on reset or page close.

## Learning goals

By the end, learners should be able to:

1. Describe the roles of the client, access point, and observer in a Wi-Fi connection.
2. Explain that a WPA2 four-way handshake confirms shared key material and establishes session keys without transmitting the passphrase itself.
3. Explain why a suitable passive WPA2-Personal capture supports offline guessing and why WPA3-Personal's SAE exchange is designed to resist it.
4. Distinguish a wordlist attack from exhaustive search and explain why a miss only means the password was absent from that list.
5. Explain how the size and predictability of the password search space affect guessing effort.

## Scene 1 — Capture and authentication

Keep the client, access point, and observer visible together. Capture and authentication have separate controls.

| Action | Interaction and animation | Terminology and explanation |
| --- | --- | --- |
| Set the passphrase | The learner enters a masked fictional passphrase in the client controls. The simulation configures the access point with the same secret. | A **client** is a device joining Wi-Fi. A **passphrase** is the secret used to authenticate to a protected wireless network. |
| Start capture | A toggle on the observer turns capture on or off. The observer's capture indicator visibly changes state. Capture starts off. | **Packet capture** records network messages for later analysis. **Passive eavesdropping** means listening to wireless traffic without joining the network or changing its messages. |
| Start authentication | A button on the client starts the authentication and connection animation. | **Authentication** checks that the client has the required secret to join the protected network. |
| Discover and authenticate | Show a beacon, then either WPA2 Open System authentication or WPA3 SAE commit and confirm frames. | A **beacon** announces the network name. **SAE** stands for Simultaneous Authentication of Equals, a password-authenticated exchange that establishes a shared starting key. |
| Associate | Show the client requesting association and the AP accepting before protected key setup. | **Association** sets up the Wi-Fi link. |
| WPA2 four-way handshake | Four numbered EAPOL-Key messages animate between client and AP. When capture is enabled, copies of the over-the-air packets travel to the observer's capture tray as they pass. When capture is off, the exchange still completes but no packets are recorded. | **EAPOL-Key** is the message type used for key setup. Message 1 sends the AP's random nonce, message 2 returns the client's nonce and an integrity check, message 3 confirms the AP's check and sends protected group-key data, and message 4 acknowledges completion. A **nonce** is a value used once. The passphrase is not sent in these packets. |
| Finish and hand off | The client shows a successful connection. The capture tray shows the frames recorded while capture was enabled. The wordlist scene opens after the complete security exchange is recorded for this lesson. | A **capture** is a saved record of observed frames. An **offline** check runs on the observer's own device using the saved data. |

Capture changes apply as each frame starts. The client can complete its connection with capture off or partly on, and the learner can turn capture on and reconnect. The animation supports pause, replay, and a static transcript.

## Scene 2 — Wordlist attack

Give the wordlist its own scene and animation. Carry forward the fictional capture and the same passphrase. Provide a replay in the other security mode so learners can hold the passphrase constant.

| Stage | Interaction and animation | Terminology and explanation |
| --- | --- | --- |
| Run the WPA2 wordlist | Candidate words move one by one through a simplified verifier linked visually to the captured handshake. Show the count and result of each check. | A **wordlist attack** checks likely passphrases from a prepared list. The demo's **verifier** models how captured handshake data can confirm or reject one guess. |
| Show the outcome | Stop on a match or finish the list and state that no match was found. Do not insert the learner's password into the list automatically. | A miss means the passphrase was not in the candidates tried. It does not prove no other guess could work. |
| Compare search size | Offer a small exhaustive search estimate using selectable character sets and password lengths. | **Brute force** means trying every candidate in a defined search space. Label the assumed rate and time estimate as illustrative. |
| Compare with WPA3 | Show the saved SAE and EAPOL-Key frames and the same list with zero offline guesses checked. | SAE requires a new interaction for each guess under the intended protocol design. A mixed network can still negotiate WPA2. |

## Technical and interaction decisions

- The normal sequence includes network discovery and 802.11 authentication and association before the EAPOL four-way handshake. WPA3 uses SAE authentication before association. The animation compresses the setup and shows a successful connection without retransmissions.
- In WPA2-Personal, the passphrase and network SSID are used to derive the Pairwise Master Key (PMK). The PMK is not transmitted over the air. The handshake uses nonces and message integrity checks to derive and confirm session keys. Define **PMK** as the shared starting key and **session key** as the key used to protect a connection.
- Handshake details vary by cipher suite and implementation. Keep packet labels conceptual unless exact fields are verified against the selected WPA2 profile.
- A captured four-way handshake can support offline testing of candidate passphrases because a candidate can be used to derive key material and check the exchange's integrity data. The simplified checker must be labeled a model, not a real WPA2 crack.
- The observer receives a copy of over-the-air packets. Show the client-to-access-point exchange separately from the observer's passive reception.
- The wordlist checker is a simplified local model, not WPA2 cryptography. Say this plainly in the interface.
- Keep animation controls keyboard accessible. Respect reduced-motion preferences and provide readable status text that conveys packet direction, capture state, guess progress, and outcome without relying on motion or color.
- Keep all user-entered passphrases in component memory only. Do not log, transmit, or persist them. Clear on reset or page close.

## Feedback

The capture toggle makes an important condition visible: the observer must already be listening when authentication occurs to record that exchange. Showing the same authentication sequence with capture on and off creates a direct comparison without adding a separate lecture. The wordlist scene then follows naturally from the captured packet record and clarifies that capture enables guessing rather than revealing the secret directly.

## Technical references checked

- NIST SP 800-97 explains IEEE 802.11i and WPA2, but NIST now marks it technologically outdated and points readers to IEEE 802.11. Use it as background, not as a current normative specification: [NIST SP 800-97](https://csrc.nist.gov/pubs/sp/800/97/final).
- Hostap's supplicant state documentation places scanning and association before the WPA four-way handshake, and notes that WPA-PSK starts the handshake after association: [wpa_supplicant states](https://hostap.epitest.fi/wpa_supplicant/devel-0.4/defs_8h.html).
- Hostap's supplicant implementation labels and processes the four EAPOL-Key messages: [wpa_supplicant WPA implementation](https://hostap.epitest.fi/wpa_supplicant/devel-0.4/wpa_8c-source.html).
- A NIST Cryptographic Module Validation Program security policy summarizes the nonce exchange, PTK derivation, protected group-key delivery, and final acknowledgement: [CMVP security policy](https://csrc.nist.gov/CSRC/media/projects/cryptographic-module-validation-program/documents/security-policies/140sp3419.pdf#page=16).
- The WPA3 connection order follows the [Cisco WPA3 Deployment Guide](https://www.cisco.com/c/en/us/td/docs/wireless/controller/9800/technical-reference/wpa3-dg.pdf#page=20). The intended resistance to offline dictionary guessing follows [RFC 7664, section 1.2.2](https://www.rfc-editor.org/rfc/rfc7664.html#section-1.2.2).
