# Freespirits Real Estate Agentic Web — candidate 0.1

## Scope and new contributions
The previous Real Estate WebMCP challenge project is retained as the baseline, not resubmitted unchanged. New work: a Cognizant/Neuro SAN portable two-agent network, browser runtime, visitor-selected inference, synthetic inventory action schemas, read-only public peer bridge, confirmation-gated local enquiry preview, no-key search/comparison UI, and regression tests. The original source's WebMCP features remain available independently.

- `real_estate_guide` is the front agent; delegates discovery and comparative reasoning to `property_analyst`.
- Analyst uses public synthetic inventory search and deterministic comparison. Every listing is synthetic; no production API call.
- Front agent may prepare a local, review-only enquiry after confirmation; that operation has no send path and collects no contact details.
- Bridge only exposes the two public synthetic reads, never an enquiry preview. Outbound peer policy closed; no partner is contacted.
- All actions use shared TypeScript operations. Public modules are generated with esbuild.
- The reference runtime and build script are copied unmodified from the organizer resource (version/commit in `reference-commit.txt`; licenses retained). The original project also retains its license.

## Reproduce
Node 22+.
```sh
npm ci
npm run build
npm test
npm run check:agentic
```
For a deployment, use **dist/**, not the source folder. The separate static site folder in the candidate archive is the same compiled output. Ensure HTTPS and GET+CORS (`Access-Control-Allow-Origin: *`) for agent-manifest.json, real_estate.network.json, links.json and bridge public assets; verify subpath works. Do not overwrite the old GitHub Pages site. Use a new isolated repo/preview/host after explicit publication approval.

## Verification so far
- Build/TypeScript and 9 unit/domain/operation tests passed.
- Organizer network validation and generated file synchronization passed; CRUSE extension intentionally not enabled.
- Two actual organizer runtime tests with a scripted model passed: delegation → search → compare → review-only preview; declined confirmation creates no preview. No charged model call.
- Organizer partner check against local static site passed, including CORS and all agent/bridge files.
- Full organizer Stage 1 checker: not run successfully. Environment denies Node network-interface enumeration, including the escalated invocation, and Chromium wrapper lacks the browser binary. Public browser UI and real LLM inference are therefore **not yet verified**. Do not claim conformance or submission.
- After publication approval, run the **unmodified** official checker at the exact HTTPS URL, not a local imitation. For a real provider call use a limited key entered only in the checker environment or browser's provider settings. Never put a credential in the repository, query string or video.

## Demonstration outline (under 2 minutes, entrant's own narration)
1. Explain synthetic data and transparent decision-making.
2. Ask the agent to find renovated 2+ bedroom rentals under €750 and compare by price and metro. Expected four fixtures, top ID thess-002, EUR 690.
3. Ask to preview an enquiry for the selected property; confirm the local preview. Explicitly show it was not sent, no PII.
4. Briefly show portable manifest/runtime and the visitor's choice of model, without revealing a key.
5. Explain what is new compared with the September WebMCP edition.

## Next gate
Confirm source and third-party rights, approve publication of a new isolated demo, verify exact public URL via official checker, capture screenshots and record Costas's narration, then prepare the Devpost draft for explicit submission approval.

## Public update — December 25, 2026
The isolated demo was published at https://infogatel2.github.io/freespirits-realestate-agentic-web/. On the initial public MVP (`d4d85e577cb928ee4e79266fe4f4b3784794e51f`), the unmodified organizer checker reported PASS at Stage 1, using the browser and public files. It explicitly skipped the optional real-model request because no API key was set; it did not reach the specialist agent in its scripted browser turns. The separate runtime tests did cover specialist delegation. A separate clean-browser manual test returned four synthetic rentals, ranked thess-002 first, and showed the disabled-send enquiry preview. The [run](https://github.com/infogatel2/freespirits-realestate-agentic-web/actions/runs/51828904217) records the checker output. Final Devpost submission remains pending.
