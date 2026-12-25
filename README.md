# Freespirits Real Estate — Agentic Web

A standalone, synthetic real-estate discovery demo for the Cognizant Open Agentic Web Challenge. A visitor can use ordinary search and comparison controls without an API key, or interact with the embedded agent network using a supported model provider of their choice.

## Demo

Live demo: https://infogatel2.github.io/freespirits-realestate-agentic-web/

The initial public MVP passed the organizer’s Stage 1 checker (files and scripted Chrome interaction), with its optional real-model request skipped because no key was provided. [GitHub Actions report](https://github.com/infogatel2/freespirits-realestate-agentic-web/actions/runs/51828904217).

Try: **Find renovated two- or three-bedroom rentals in Thessaloniki under €750 and compare them by price and metro access.** Then ask to prepare a review-only enquiry for `thess-002`. A preview never sends a message or collects contact details.

## What is new

The September 2026 [Real Estate WebMCP edition](https://github.com/infogatel2/freespirits-realestate-webmcp) provides the synthetic inventory, deterministic property ranking, and WebMCP interfaces. This separate December challenge edition adds the portable `real_estate` two-agent network, organizer browser runtime, visitor-selected inference, public read-only peer bridge, confirmation-gated local preview, no-key search/comparison controls, and runtime verification. Original project and production services remain unchanged.

- Front agent: `real_estate_guide` delegates to `property_analyst`.
- Public tools: synthetic search and comparison; local enquiry preview requires explicit confirmation.
- No production API, transaction, reservation, customer data, or outbound peer contact.
- Public discovery: `agent-manifest.json`, `real_estate.network.json`, `links.json`, and `/bridge/` relative to the demo's base path.

## Build and verify

Node 22 or newer:

```sh
npm ci
npm run build
npm test
npm run check:agentic
```

Serve `dist/` over HTTPS with public GET/CORS on discovery files. The GitHub Pages workflow builds from `main`. The local tests cover domain logic and an actual organizer runtime with scripted inference. They do not prove full public conformance or real-model behavior. The deployment workflow also runs the pinned official Stage 1 checker with no paid model request.

See [scope, limitations and verification](docs/cognizant/MVP.md). Baseline and organizer revisions are recorded in `docs/cognizant/`.

## License

MIT for this project; copied organizer/runtime materials retain their own licenses and notices, including Apache-2.0. See [LICENSE](LICENSE) and [runtime license](public/runtime/LICENSE.txt).
