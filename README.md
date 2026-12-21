<div align="center">

# REDSHIFT · Farrukh Ahmad

**Game Developer & Full Stack Developer**

[Recruiter snapshot](https://farrukh-ahmad-dev.vercel.app/#Recruiter) · [Play in 3D](https://farrukh-ahmad-dev.vercel.app/play) · [Guided tour](https://farrukh-ahmad-dev.vercel.app/tour) · [REDSHIFT Lab](https://farrukh-ahmad-dev.vercel.app/#studio)

[![REDSHIFT widescreen showreel poster](public/videos/promo-poster.jpg)](https://farrukh-ahmad-dev.vercel.app/videos/promo.mp4)

**[Watch the 45-second showreel](https://farrukh-ahmad-dev.vercel.app/videos/promo.mp4)**

</div>

I built REDSHIFT so you can explore my work at your own pace. Fly through a spaceport in rocket boots, try a game mechanic in your browser, or pick a role and see which projects and experience match it.

## Start with a role

The [Recruiter Snapshot](https://farrukh-ahmad-dev.vercel.app/#Recruiter) brings the relevant projects, skills and experience together in one view.

| Role | Where to start |
| --- | --- |
| [Full stack](https://farrukh-ahmad-dev.vercel.app/?role=web&work=waypoint-project-management#Recruiter) | Explore team collaboration in Waypoint and checkout and inventory in Lumière. |
| [Games](https://farrukh-ahmad-dev.vercel.app/?role=games&work=mask-jam-stealth-game#Recruiter) | Try sound-based stealth in Mask Jam, then explore VR Pit Stop, Ragdoll Fighting and the Emotion-Aware AI Containment Lab. |
| [DevOps](https://farrukh-ahmad-dev.vercel.app/?role=devops&work=coin-drift#Recruiter) | Review my DevOps internship alongside Coin Drift. |
| [Frontend](https://farrukh-ahmad-dev.vercel.app/?role=frontend&work=frontend-development-projects#Recruiter) | Review responsive interfaces across desktop and mobile, including REDSHIFT and Lumière. |

**AI match** runs in your browser. Paste a job description and a local classifier suggests a role. Keyword and technology matches surface up to three relevant projects or experience entries, each with an interview question. The job description stays on your device.

**Compare** puts up to three projects side by side, with saved projects listed first. Open **Recruiter tools** to compare required skills, preview my résumé or copy a link that preserves the selected role and project. You can also download a role-specific PDF or the original résumé.

## Play the portfolio

[Enter the spaceport](https://farrukh-ahmad-dev.vercel.app/play) with my custom Blender avatar. Eleven stations connect the launch pad to the rest of the portfolio. Collect skill orbs in Skill Grove, browse projects in Arcade Hall, watch the reel in Promo Cinema or send a message from Comms Tower.

Try the rocket boot circuit, change gravity or follow the [guided tour](https://farrukh-ahmad-dev.vercel.app/tour). On a phone, use the joystick to move and drag to orbit the camera.

| Keyboard | Action |
| --- | --- |
| W A S D · Shift · Space | Move, boost and apply vertical thrust |
| G | Cycle gravity settings |
| E or Enter | Open a nearby station |
| H or ? | Toggle help |
| Esc | Close a panel or skip a flight |

### Three browser mini-games

Visit [Arcade Hall](https://farrukh-ahmad-dev.vercel.app/play?zone=projects&view=panel), choose a game below and select **Play mini demo**.

| Game | Challenge | Time |
| --- | --- | --- |
| Mask Jam | Time seven footsteps to the sound waves without alerting the guard. | 24 seconds |
| Coin Drift | Steer around barriers and collect ten coins. | 21 seconds |
| VR Pit Stop | Loosen the bolts in sequence, swap the wheel and tighten it again. | 18 seconds |

## REDSHIFT Lab

Open [the lab](https://farrukh-ahmad-dev.vercel.app/#studio) to try three tools.

- **Audio** — Play the REDSHIFT score or open a local audio file. Switch between spectrum and waveform views, seek through the track and watch the peak frequency change. Your file stays on your device.
- **Terminal** — Type `help` to list commands or `find unity` to search the portfolio.
- **GitHub** — Browse my public repository count, followers and five most recently pushed repositories through [the GitHub route](app/api/github/route.ts).

## Run locally

Use **Node.js 22** and npm, matching [CI](.github/workflows/ci.yml).

```sh
git clone https://github.com/farrukhh31/farrukh-ahmad-dev.git
cd farrukh-ahmad-dev
npm ci
npm run dev
```

Open [the main site](http://localhost:3000), [the spaceport](http://localhost:3000/play) or [the tour](http://localhost:3000/tour). The portfolio, role matcher and built-in English and Urdu guide work without external AI credentials. In development, contact messages default to local files in `.contact-outbox`.

### Optional chat backend

The [chat route](app/api/chat/route.ts) uses the built-in guide for profile questions and falls back to it when the backend is unavailable. To run the FastAPI retrieval service, open a second terminal in the repository root with Python 3.12 and an activated virtual environment.

```sh
cd backend
python -m pip install -r requirements.txt
python -m uvicorn app.main:app --reload --port 8000
```

Set `CHAT_API_URL=http://localhost:8000` in the root `.env.local` and restart Next.js. Set the same `CHAT_SHARED_SECRET` in both services when using shared-secret authentication.

### Configuration

Keep credentials in local environment files or your hosting provider's settings. Only the public site URL belongs in a browser-visible variable.

| Setting | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Override the default portfolio origin for another deployment. |
| `CONTACT_SECRET` · `CONTACT_ALLOWED_ORIGINS` | Sign contact tokens in production and allow additional origins when needed. |
| `CONTACT_TRANSPORT` · `CONTACT_TO` · `CONTACT_FROM` | Choose `file` or `smtp` and configure delivery addresses. |
| `SMTP_HOST` · `SMTP_PORT` · `SMTP_SECURE` · `SMTP_USER` · `SMTP_PASS` | Configure SMTP delivery on the server. |
| `ANALYTICS_KEY` | Protect the private statistics dashboard. |

See the [contact guide](docs/CONTACT.md) and [deployment guide](docs/DEPLOYMENT.md) for service configuration.

## Inside the code

The site uses Next.js 16, React 19 and TypeScript. Three.js and React Three Fiber render the spaceport. Framer Motion handles interface transitions.

| Source | What lives there |
| --- | --- |
| [Recruiter Snapshot](components/RecruiterSnapshot) | Role navigation, local classifier, comparison tools and PDF export |
| [Projects](components/Projects/Projects-s.ts) · [Experience](components/Experience/ExperiencedData.ts) | Portfolio records used by the role matcher |
| [Lab](components/studio) · [Arcade](components/Arcade) | Audio visualization, terminal, GitHub feed and mini-games |
| [Spaceport](components/game) · [Game logic](lib/game) · [Tour](components/tour) | Avatar, stations, controls, flight and guided camera |
| [API routes](app/api) · [Python service](backend) | Contact, analytics, GitHub, chat and optional retrieval |

### Checks

```sh
npx tsc --noEmit
npm run lint
npm test
npm run build
```

CI also runs the Python tests from `backend` with `python -m pip install -r requirements-dev.txt` and `python -m pytest -q`.

---

[Farrukh Ahmad](https://farrukh-ahmad-dev.vercel.app/) · [Get in touch](https://farrukh-ahmad-dev.vercel.app/#contact) · [GitHub](https://github.com/farrukhh31)
