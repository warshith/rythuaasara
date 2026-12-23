# RythuAasara

**Smart Farming. Healthy Crops. Better Future.**

A web app that helps farmers spot crop diseases and pests early. It covers four crops only: **paddy, chilli, cotton and tomato**. It works in Telugu and English.

## Run it

You need Node.js 22.5 or newer.

```powershell
npm install
copy .env.example .env      # then open .env and paste your Gemini key
npm start
```

Open http://localhost:3000

Get a free Gemini key at https://aistudio.google.com/apikey and put it after `GEMINI_API_KEY=` in `.env`.
Without a key the site still runs (weather, map, alerts, diary all work), but photo scanning is switched off and the assistant falls back to a basic keyword mode. Both say so on screen.

When the server starts it checks the key and the model name and prints the result. If Google retires `gemini-3.5-flash`, it lists the models that are available; set `GEMINI_MODEL` in `.env` to one of them.

## What is real and what is not

| Feature | Source |
|---|---|
| Crop photo scan | Real: your photo goes to Gemini (vision), which may only choose from the known problems of the crop you picked. If it is unsure (confidence under 60%) the site says it could not identify the problem reliably. The result is labelled "AI-assisted". |
| Weather and warnings | Real: live forecast from Open-Meteo. No numbers are invented. |
| Disease risk table | Rules of thumb (see `RULES` in `server/lib/weather.js`) applied to the real forecast. The page says it is not a prediction. |
| Outbreak map, 3 km alerts | Real reports from farmers using the site. The map starts **empty**. There is no demo data. |
| Telugu voice | Browser speech recognition (`te-IN`, best in Chrome) plus Gemini for the answer. |
| Treatment and prevention text | Written by hand in `server/data/knowledge.js` (not made up by the AI), in English and Telugu. |

## Privacy

- No accounts. Each browser gets a random id, stored on the phone, which links it to its own scans and diary.
- Outbreak reports store only a location rounded to about 1 km. The pin on the map is shifted a little more. Names and exact locations are never stored or shown.
- A report counts as "confirmed spread" when 3 different devices report the same problem within 3 km in 14 days.

## Extra feature: My Field diary and spray timing

`/diary` lets a farmer save scans and sprays per plot with follow-up reminders (these also appear on the Alerts page). It also shows the best hours to spray in the next 48 hours (no rain for 3â€“4 hours, light wind, daytime) from the live forecast.

## Where to change things

```
server/
  index.js              server start-up and routes
  data/knowledge.js     crops, diseases, pests: symptoms, causes, treatment, prevention (EN + TE)
  lib/weather.js        Open-Meteo calls, risk rules, alert thresholds, spray-window rules
  lib/gemini.js         Gemini connection
  lib/outbreaks.js      3 km radius, "confirmed" rule (RADIUS_KM, CONFIRM_DEVICES)
  routes/               one file per feature (scan, weather, outbreaks, notifications, assistant, diary)
public/
  css/style.css         colours are variables at the top
  js/i18n.js            every sentence on the site, English and Telugu
  js/app.js             shared code: language, location, header, footer
  js/<page>.js          one script per page
  img/                  photos (credits in img/credits.json, shown at /credits)
data/                   SQLite database and uploaded scan photos (created automatically)
```

To add a sentence, add the same key to both `en` and `te` in `public/js/i18n.js`.

## Limits to be honest about

- A general vision model is not a trained plant-pathology classifier. It does well on clear leaf photos and can be wrong on blurry or unusual ones. Farmers are told to confirm with their agriculture officer before buying chemicals.
- Telugu text was written carefully but should be read by a native Telugu-speaking agriculture expert before public release, especially the treatment advice and doses.
- Browser read-aloud in Telugu needs a Telugu voice installed on the phone.
- Alerts are shown on the Alerts page and, if the farmer turns them on, as browser notifications while the site is open. There is no SMS or background push.

## Photo credits

Photographs are free-licensed images from Wikimedia Commons. Names and licences are on the `/credits` page.
