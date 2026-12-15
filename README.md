# Website polish checklist

A Claude skill for making a website or web app feel premium and trustworthy. It covers motion and interaction details, backgrounds, loading states, copy, speed and security basics.

See every item animated at [swondon.com/checklist](https://www.swondon.com/checklist).

## Install

**Claude Code:** copy the skill folder into your skills directory.

```sh
git clone https://github.com/Swondon/website-polish-checklist
cp -r website-polish-checklist/website-polish-checklist ~/.claude/skills/
```

**Claude.ai:** zip the `website-polish-checklist` folder and upload it under Settings > Capabilities > Skills.

## Use it

Ask Claude to review or build a page, for example:

> Review this site against the website polish checklist. Mark each item done, missing or not relevant, and fix the missing ones that people will notice most.

## Where it comes from

`SKILL.md` is generated from the checklist on swondon.com (`public/checklist.md` and `src/design/checklistInfo.ts` in that site's repo, via `scripts/checklist-skill.mjs`). Edit it there and copy the output here, so the page and the skill stay the same.

`sky-switch.ts` is the dark mode switch from the "Add a dark mode" item (`src/components/skySwitch.ts` on swondon.com): a glass knob where the moon eclipses the sun, with a held corona ring and a diamond-ring flash. Plain DOM and SVG, no dependencies; based on Apoorv Darshan's [Eclipse toggle](https://github.com/apoorvdarshan/eclipse-toggle) (MIT). Colour it with `--sky-track`, `--sky-line`, `--sky-ink`, `--sky-knob`, `--sky-sheen`, `--sky-glow` and `--sky-night`.
