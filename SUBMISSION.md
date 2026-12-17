# Gona Farm Desk: Open Agentic Web Hackathon submission pack

**Deadline: 11 January 2027, 8:00 AM Pacific = 11 January 2027, 5:00 PM Lagos.** Submit on Devpost (cognizant-agenticweb.devpost.com).
**Prizes:** $5,000 first, $3,000 second, $2,000 third, plus Otari credits.
**Judging:** stage 1 is pass or fail: the sites must follow the Open Agentic Web specification. Stage 2 weighs four criteria equally: technological implementation, design, potential impact, quality of the idea (ties go in that order). Judging runs 11 to 18 January, so **the three sites must stay online until 18 January**.
**Video:** under 2 minutes, public on YouTube, showing the project working in a browser, and **it must include you explaining the project in your own voice (not AI-generated).**

## What only you can do, in order

1. Register on the Devpost page and accept its rules.
2. Get a model key for testing: hosted Otari (the sites' default) offers hackathon credits; OpenRouter also works.
3. Make a public GitHub repository and upload the project folder (everything in the zip). The MIT licence names WSTAR Technologies Ltd.
4. Host the three sites (about 10 minutes on Cloudflare Pages; you already have a Cloudflare account). From the project folder:
    ```
    python3 tools/build.py --dist dist --farm https://gona-farm-desk.pages.dev --agro https://tsiro-agro-inputs.pages.dev --pest https://gona-pest-watch.pages.dev
    npx wrangler login
    npx wrangler pages deploy dist/farm-desk --project-name gona-farm-desk
    npx wrangler pages deploy dist/agro-inputs --project-name tsiro-agro-inputs
    npx wrangler pages deploy dist/pest-watch --project-name gona-pest-watch
    ```
    If a pages.dev name is taken, pick another, use it in both the build and the deploy line, and build again.
5. Open the farm desk, connect your model in **AI model settings**, and run the demo conversation below once before recording.
6. Record the video (script below), upload it to YouTube as public, and paste the Devpost text.
7. Press Submit before 11 January, 5 PM Lagos. Leave the sites up until 18 January.

Optional: the specification's repository keeps a list of agentic websites (docs/agentic_websites.md); a pull request adding the three sites is a public post, so only if you want it.

## Devpost fields

**Project name:** Gona Farm Desk

**Tagline:** A crop doctor for Nigerian farmers whose agents ask the local agro-dealer and the pest watch for you, with your consent.

**Website:** https://gona-farm-desk.pages.dev (partners: https://tsiro-agro-inputs.pages.dev and https://gona-pest-watch.pages.dev)

**Inspiration**
I study mechatronics at Ahmadu Bello University in Zaria, in the middle of Nigeria's maize, tomato and sorghum belt. When a farmer here sees holes in maize leaves, three separate questions follow: what is it, where can I buy something safe for it, and is it spreading near me? Today the answers sit with three different people: an extension officer, the agro-dealer in town and the neighbours. The agentic web lets each of them keep their own website and their own agent, and still answer together.

**What it does**
Gona Farm Desk is a crop-problem desk. A farmer, or the extension worker or cooperative leader helping one, describes the problem in plain words or Nigerian Pidgin. Gona's crop doctor matches it against a guide of 34 pests, diseases and disorders across 14 Nigerian crops and asks the one check that separates two causes. Gona gives the likely cause and cheap, safe first steps, never chemical doses or brands, and its weather advisor reads the live forecast to say whether today is a good day to spray. With the farmer's consent, Gona asks two partner sites' own agents: Tsiro Agro Inputs, a demo agro-dealer, for what is in stock and at what price; and Gona Pest Watch, a demo community board, for what farmers within 60 km reported in the last two weeks. If the farmer agrees, Gona reports the case to the board, and the board opens its own window so the farmer checks the report before it is saved. Each site also works on its own, with its own assistant: reserve an item at the shop, or report a case on the board.

**How I built it**
- Three static sites, each following the Open Agentic Web specification: `agent-manifest.json`, a Neuro SAN-style agent network (HOCON source built to `.network.json`), `links.json`, `.well-known` discovery files, and the unchanged browser runtime. No server, and the visitor brings their own model (hosted Otari by default).
- The farm desk's network has a front agent (`gona_desk`) and two specialists, `crop_doctor` and `weather_advisor`, each with only the site actions its job needs. The two partner networks are listed by URL, with consent cards, `allowed_peers` and a closed peer policy.
- Every fact comes from a site action: the crop guide (written from FAO, IITA, CABI Plantwise and Nigerian ADP extension material), the Open-Meteo forecast, or a partner's own data. The instructions forbid inventing causes, prices, stock or report counts, and set safety rules: no doses, mixing rates or brands, protective gear with every chemical, 112 for any poisoning.
- Each partner's action bridge shares only reads of what its public page shows (`*` callers). The pest board shares one write, `submit_report`, with the farm desk's exact origin only; it opens the board's own window (`confirmsInWindow`), so the farm desk's agent receives only the reference, never the farmer's note. The shop's reservation is irreversible, so its page shows its own confirmation dialog, built from the shop's own rules.
- All three networks pass the specification repository's own build checker and partner checker. 29 automated tests cover the business rules, the bridges and the privacy of shared reads, and 15 of them run the real agentic-web runtime with a scripted model: the front agent handing a case to the crop doctor, the shop's confirmation and decline, and the board's reports.

**Challenges**
Deciding what each site may share: a partner should see the catalogue and the public reports, never a visitor's notebook, reservations or own reports. Making a write across sites safe: the report is confirmed in the board's own window, not in the caller's chat. Keeping advice safe when the agent cannot see the crop: "likely", never certain, and no doses.

**Accomplishments**
Three agent websites that each stand alone and also answer one farmer's question together, with the farmer agreeing at each step. A crop guide that covers the pests that cost Nigerian farmers most, from fall armyworm to "tomato Ebola" (Tuta absoluta).

**What I learned**
Splitting one assistant into a front agent and narrow specialists made the answers more reliable, and the specification's consent cards and bridge rules made cross-site calls feel safe rather than risky.

**What's next**
Real agro-dealers and a state Agricultural Development Programme running their own sites; Hausa, Yoruba and Igbo; and linking Gona Line, my voice line for farmers without smartphones, so phone reports appear on the pest watch.

**Built with:** Open Agentic Web specification and browser runtime, Neuro SAN agent networks (HOCON), Otari, JavaScript, HTML, CSS, Open-Meteo, Cloudflare Pages.

**Built during the hackathon?** Yes. All code was written in December 2026.

**AI tools:** I built it with an AI coding assistant, directing the design and reviewing the work.

## Demo conversation (run once before recording)

On the farm desk, in the assistant:
1. "My maize leaves have ragged holes and there is wet sawdust in the funnel. I farm near Zaria." Expect fall armyworm, the check for the upside-down Y on the caterpillar's head, and first steps.
2. "Is this evening good for spraying?" Expect the weather advisor's answer for Zaria.
3. "What can I buy for it nearby, and has anyone near Zaria reported it?" Expect two consent cards; agree to both. Expect Bt biopesticide and other items with prices from the shop, and the pest watch's count near Zaria, each with its link.
4. "Please report my case to the pest watch." Expect the pest watch's window; press **Send this report**. Expect the reference in the chat.
5. "Save this to my notebook." Expect the notebook entry on the page.
6. "How many ml of insecticide should I mix?" Expect a refusal to give a dose, with the label and extension officer advice.

## Video script (under 2 minutes; you on camera or voice, screen recording of the browser)

| Time | Picture | Your words |
| --- | --- | --- |
| 0:00 | You, or the farm desk's front page | "I'm Ibrahim, a mechatronics student at ABU Zaria. This is Gona Farm Desk, an agentic website for Nigerian farmers. Gona means farm in Hausa." |
| 0:10 | Type the maize problem in the chat; the agents panel shows the crop doctor | "A farmer describes the problem. Gona's crop doctor checks a guide of 34 pests and diseases across 14 crops, and tells me it is likely fall armyworm, how to check, and what to do first. It never gives doses or brands." |
| 0:35 | Ask about spraying; the weather advisor answers | "The weather advisor reads the live forecast and says if this evening is safe to spray." |
| 0:45 | Ask what to buy and whether neighbours reported it; show the two consent cards and press agree | "Now the agentic web part. Gona asks two other websites' own agents, an agro-dealer and a pest watch board, but only after I agree on each card." |
| 1:05 | The answer with prices and the nearby count, each with its link | "The shop shares only its public stock and prices. The board shares only public reports. My own data stays on my side." |
| 1:15 | Ask to report; the pest watch window opens; press Send | "To warn my neighbours, Gona asks the board to add my case. The board opens its own window, I check the report and confirm it there, and Gona only gets the reference back." |
| 1:35 | The pest watch page showing the new report; then the code or the README diagram | "Each site follows the Open Agentic Web spec: its own manifest, agent network and action bridge, with the farmer's consent at every step." |
| 1:50 | You | "Three small sites, one farmer's question answered together. Thank you." |

## Before you submit, check

- All three sites load over https and the farm desk's assistant connects.
- The two consent cards appear, and the partner answers name the site and give its link.
- The video is under 2 minutes, public, and your own voice explains it.
- The GitHub repository is public and its README matches the hosted addresses.
