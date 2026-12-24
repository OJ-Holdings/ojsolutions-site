# Demo kit

Paste a lead's build brief, get a private demo website.

```
node scripts/demo-kit/make.mjs
```

1. On the lead, press **Copy build brief**.
2. Run the command. It reads the clipboard.
3. It prints the page, pictures of it, and a "Still needed" list.

The page lands in `public/for/`, next to the hand-made demos. It goes live when it is merged, same as any change.

## Make it stronger

```
node scripts/demo-kit/make.mjs --facts facts.txt --photos "C:\path\to\photos" --design van
```

**Facts file.** One fact per line. Leave out what you don't know.

```
Phone: (555) 555-0100
Hours: Mon to Fri 8 to 5
Services: Driveways, House washing, Roof washing
Service area: Town One, Town Two
Colours: navy, #e8792b
Logo: logo.png
Review: "What they wrote, word for word." - Name (Google)
About: A line about the owner.
Headline: Their own saying, if they have one.
Fact: Insured
```

**Photos.** Only the lead's own work, never stock. Name pairs `before-driveway.jpg` and `after-driveway.jpg` and they become a before and after. Other file names become captions. Put `logo.png` in the same folder if you have it.

**Design.** The kit picks one from the trade, photos, colours and problem. Say another with `--design`:

| Name | What it is | Good for |
| --- | --- | --- |
| `washed` | A dirty slab you wash clean to find their name | Pressure washing |
| `pane` | A window with a squeegee. The view is a street, a harbor or hills, by day or night, from their name and towns | Window cleaning |
| `house` | The page is a house, roof to lawn, with a downspout down the side | Gutters |
| `ridge` | Looking up a roof, half washed, with a form shaped like a house | Roof washing |
| `dusk` | A house at night, and you pick the lights | Holiday lighting |
| `van` | Their name and number on a work van | Any trade, loud colours, "nobody can find our number" |
| `album` | Led by their photos | Anyone with two or more good photos |

**Their name.** With no logo, the kit looks for a picture in the name (a ladder, a half moon, a flamingo) and draws it by the name. Give it their real logo and the drawing goes away.

**Change one later.** `--replace <page name>` rebuilds it at the same link. It only touches pages this kit made.

## What it won't do

- Make things up. If a fact is missing, that part is left out. If two facts disagree, both are left off and it tells you.
- Show the private notes ("The problem to fix", "What they said"). They only steer the design.
- Save a page that fails a check: a fact not in your input, no demo label, a broken image, text off the screen or hard to read on a phone, or any demo rule in `scripts/verify-site.mjs`.

## Keep leads private

This repo is public. Keep briefs, facts and photos in `scripts/demo-kit/leads/` (git ignores it) or outside the repo. The kit refuses to read them from anywhere else in here. A demo you push is public too, name and phone included.

## Changing the kit

- Every sentence a page can say is in `lib/copy.mjs`. A line that is not there fails the check.
- `npm run demo:test` builds the eight made-up businesses in `samples/` and proves the checks catch mistakes. Add `-- --every` for every design on every business.
