---
name: website-polish-checklist
description: Use when building, reviewing or polishing a website or web app so it feels premium and trustworthy. Covers motion and interaction details, backgrounds, loading states, copy and legal "de-slop", speed, and security basics.
---

# Website polish checklist

Ian's checklist for making a website feel premium. The live version, with an animation of every item, is at https://www.swondon.com/checklist.

## How to use it

**Reviewing a site.** Go through every item below against the code and the running site. For each one, mark it **done**, **missing** or **not relevant**, and give the file or page it applies to. Lead with the missing items that people will notice most: motion and feedback first, then copy, then speed and security. Don't pad the review with items that don't apply.

**Building or changing UI.** Apply the items that fit what you're building, without being asked: springs and strong ease-out for motion, press feedback on buttons, origin-aware menus, tabular numbers, layered shadows, balanced headlines, skeletons, undo instead of confirm dialogs. Keep animations short (150-300ms), interruptible, and off for prefers-reduced-motion.

**Writing copy.** Follow the Copy items: specific headlines, benefits before features, one to three points per section, no em dashes, no "it's not X, it's Y", proof next to claims, and the main objection answered next to the call to action.

**Security and speed.** Treat the Security items as requirements, not suggestions, and flag any that are missing as the highest priority.

## Motion

- **Ease out strongly: start fast, land soft.** Fast at the start, gentle at the end: feels responsive and natural. Use a strong ease-out such as cubic-bezier(0.23, 1, 0.32, 1) for things entering or reacting to input. Linear looks mechanical and ease-in feels laggy because the motion starts slow right when the user acts.
- **Use springs for motion.** Motion that settles like a physical object, with a hint of overshoot. Use a spring (stiffness, damping, mass) instead of a fixed duration: Framer Motion's type: 'spring', React Spring, or CSS linear() easing generated from a spring. Springs keep their velocity when interrupted, so they never jerk. Keep bounce low (0.1-0.25) for UI.
- **Make animations interruptible.** Change direction mid-animation without a jump. Animate from the current value and velocity, not from the start: use CSS transitions (not keyframes) or springs. A toggle tapped twice quickly should reverse smoothly.
- **Open accordions smoothly.** Panels grow to their content height instead of popping open. Animate grid-template-rows from 0fr to 1fr (with overflow: hidden on the child) over about 250ms ease-out. That animates to the real content height with no measuring. Rotate the chevron in step.
- **Grow menus from the button that opened them.** A menu scales out of its trigger, not out of thin air. Set transform-origin to the side the menu is anchored to (Radix exposes --radix-popover-content-transform-origin) and animate from scale(0.95) and opacity 0. It ties the menu to what opened it.
- **Slide stepper steps in the direction of travel.** Next slides in from the right, back slides in from the left. Track the direction of the last move (+1 or -1) and use it for the enter and exit offsets: the new step comes in from x = 40px * dir while the old one leaves to x = -40px * dir, with a short fade. It tells people where they are in the flow.
- **Rubber-band carousels dragged past the end.** Dragging past the end resists, then snaps back. Past the edge, move the track by a damped amount: offset = (1 - 1 / (overscroll * 0.55 / width + 1)) * width, the same curve iOS uses. On release, spring back to the edge. It feels physical and says "that's the end".
- **Let sheets swipe to dismiss.** Drag a bottom sheet down to close it. Let the sheet follow the finger. Dismiss when it passes about 30% of its height or is flicked fast; otherwise spring back. Vaul does this for React.
- **Animate between pages.** Pages fade and slide in so you never lose your place. Animate route changes with a short fade plus a small slide (150-250ms), using the View Transitions API or a layout animation library. Keep it quick; the goal is continuity, not a show.
  - **Grow cards into the page they open.** Tap a card and it expands into the full page; back shrinks it home. Share an element between the card and the page (view-transition-name, or Framer Motion layoutId) so the card's box morphs into the page header. Reverse it on back.
  - **Blur one page into the next.** The old page blurs out as the new one sharpens in. Crossfade over about 250ms while the outgoing page goes to blur(6px) and the incoming one comes from it. It hides layout differences between pages better than a plain fade.
  - **Slide pages in the direction of travel.** Forward slides in from the right; back slides in from the left. Track whether the navigation went deeper or back (history index, or route depth), and set the slide direction from it. A small offset of 16-40px with a fade is enough.
  - **Reveal the new page from where you clicked.** A circle grows out of the click until it fills the screen. Record the click position, then animate clip-path: circle(0 at x y) to circle(150% at x y) on the new page, or use ::view-transition-new with the same clip-path. Save it for moments that deserve it, like switching themes.
  - **Stagger content in as the page arrives.** Headline first, then the rest, a beat apart. Fade and lift each block in with a 40-60ms delay between them, capped so the last one lands within about 400ms. Only do it on first arrival, not on every re-render.
  - **Keep shared headers still while the content changes.** The header and nav stay put; only the page body moves. Give the persistent parts their own view-transition-name (or keep them outside the animated route outlet) so they don't fade with the page. People keep their bearings.
- **Use view transitions.** The browser morphs elements between two states or pages. Wrap the DOM update in document.startViewTransition() and give shared elements the same view-transition-name. The browser animates position and size between the two.
- **Support predictive back.** Swiping back previews the previous page before you commit. On a back swipe, shrink the current page and reveal the previous one under it, tracking the finger. Release past the threshold to go back, or cancel. Android 14+ supports it natively.
- **Study Emil Kowalski's design tools.** Sonner, Vaul and his animation course: polished building blocks. Use Sonner for toasts, Vaul for drawers, and the ideas in animations.dev (springs, ease-out, interruptibility) as a reference for how motion should feel.

## Feedback

- **Shrink buttons slightly when pressed.** A 2-4% squeeze on press makes the button feel pushed. On :active, transform: scale(0.97) with a 100-150ms ease-out transition. Keep it small; more than 5% looks like a glitch. Release back with the same timing or a light spring.
- **Make buttons tactile.** A bright inner top edge and a press squeeze make a button feel physical. Add box-shadow: inset 0 1px 0 rgba(255,255,255,.25) for the lit top edge, a subtle gradient, and scale(0.97) on press. On press, drop the highlight a little so it reads as pushed in.
- **Blur icons into each other when they change.** Copy becomes a check through a quick blur and scale, not a hard swap. Stack both icons. The outgoing one goes to opacity 0, scale 0.6 and filter: blur(4px); the incoming one does the reverse, both over about 200ms. The eye reads it as one icon changing state.
- **Keep a button's size when its label changes.** Copy prompt turns into Copied in place: the button holds its width and the new word slides in. Stack both labels in one grid cell (display: inline-grid, each label at grid-area: 1 / 1) so the longest one sets the width. Swap them with a short slide, fade and blur (200-280ms), and blur the icon into a check at the same time. Switch back after about 1.5 seconds. A button that shrinks or jumps when it confirms reads as a glitch, not a success.
- **Shake inputs that have an error.** A quick side-to-side shake says "no" without a word. On a failed submit, add a class that runs a 300-400ms keyframe of translateX(0, -6px, 6px, -4px, 4px, 0) and turn the border red. Remove the class on animationend so it can run again. Pair it with an error message, because a shake alone is missed by screen readers.
- **Show form errors clearly.** Errors appear next to the field, in plain words. Validate on blur and submit, show the message under the field in red with an icon, and keep what the person typed.
- **Show password strength as people type.** A meter that fills and changes color as the password gets stronger. Score with zxcvbn (not just length rules), show a 4-step bar that animates in, and list what would help. Never block paste.
- **Show loading states.** Every button and view shows that it's working. Disable and show a spinner on buttons while submitting, and use skeletons for content. Never leave a click with no feedback.
- **Show skeletons while content loads.** Gray shapes in the layout's place while content loads. Render placeholder blocks that match the real layout, with a slow shimmer (a moving gradient, 1.5-2s). It avoids layout shift and feels faster than a spinner.
  - **Sweep a wave across the pieces.** A highlight travels piece by piece, not as one flat sweep. Give each block the same pulse with a growing delay (about 90ms apart) so the shimmer moves across the layout. It reads as progress rather than a frozen screen.
  - **Morph between placeholder shapes.** One shape eases between avatar, card and line. Animate border-radius, width and height between the shapes your content uses. Good for small spots like an avatar or a badge where a flat bar looks dead.
  - **Reveal the real content line by line.** Each bar gives way to its real line, one after another. When data arrives, fade each bar out and its line in with a 150-200ms stagger, with a little blur and lift. The switch feels like the page settling, not swapping.
  - **Sharpen a blurred preview of the image.** A tiny blurred version of the image comes into focus. Inline a 20px thumbnail or a blurhash as the placeholder, blur it, then crossfade to the full image as it loads. People see the colors and shape right away.
  - **Let skeletons breathe slowly.** A soft, slow pulse, slightly out of step. Pulse opacity between about 0.55 and 1 over 2-2.5 seconds, with the blocks slightly out of phase. Calm enough for loads that take a while.
  - **Shimmer in soft colour**
  - **Draw text lines in as if typed.** Lines draw in from the left, one after another. Reveal each bar with clip-path in steps, then hold. It suits chat replies and generated text, where content really does arrive word by word.
  - **Scan the real card into view.** A light line passes and leaves the real content behind it. Sweep a thin glowing line down the card and clip the skeleton away above it as it goes. Best for one card or panel, not a whole page.
  - **Draw skeletons in ASCII.** Placeholder lines made of shaded text characters. Fill each line with block characters (░▒▓█) in a monospace font and shift a brighter run along them. It suits terminals, developer tools and anything with a retro look.
  - **Shimmer with a dithered pattern.** A 1-bit checker pattern with a gap that sweeps across. Fill the blocks with a tiny repeating checker or dot pattern, then move a soft band of background color over them. Pairs well with pixel or print styles.
  - **Scramble text into place.** Random characters settle into the real words. Show random characters where the text will be, then lock in the real ones left to right as data arrives, over about half a second. Keep it to headings and short labels.
  - **Trace outlines before filling them.** The card draws its own outline, then fills in. Draw each block's border with an SVG stroke-dashoffset animation, then fade the fill in. It reads like a blueprint becoming the real thing.
  - **Ripple a field of dots.** A grid of dots pulses outward in a wave. Lay a dot grid over the area that's loading and pulse each dot with a delay based on its distance from one corner. Good for big empty areas like maps and charts.
  - **Spin a braille loader beside the text.** A tiny text spinner next to the placeholder lines. Cycle through the braille spinner frames (⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏) every 80ms in a monospace font. It's one character wide, so it fits inline next to a label or a line of text.
- **Use blurred placeholders for images.** A tiny blurred preview shows while the image loads. Store a BlurHash or ThumbHash string (about 20-30 characters) with each image and paint it immediately, then fade the real image in on load. No gray boxes.
- **Update the UI optimistically.** Show the result right away, and sync in the background. Update the UI as if the request succeeded (a like, a rename, a moved card), send the request, and roll back with a message if it fails. TanStack Query and React's useOptimistic support this.
- **Offer undo instead of confirm dialogs.** Do it now, offer Undo, instead of asking "are you sure?" Perform destructive actions immediately and show a toast with Undo for about 5 seconds. Delay the real delete until the toast closes. Faster than a confirm dialog and just as safe.

## Visual details

- **Use concentric corner radii.** Inner radius = outer radius minus the padding, so curves stay parallel. When a rounded element sits inside another, set inner radius = outer radius - padding. A 20px card with 8px padding gets 12px children. Equal radii on both look pinched at the corners.
- **Use continuous corners.** Squircle corners that curve smoothly into the edge. A regular border-radius has a visible kink where the arc meets the straight edge. Continuous corners (iOS style) ease in. Use an SVG mask, the figma-squircle package, or corner-shape: squircle where supported.
- **Layer shadows for realistic depth.** Several soft shadows stacked look like real light. Stack 3-5 shadows that double in blur and offset with low opacity each, for example 0 1px 1px rgba(0,0,0,.08), 0 2px 4px rgba(0,0,0,.08), 0 8px 16px rgba(0,0,0,.08), 0 16px 32px rgba(0,0,0,.08). One big shadow looks flat and muddy.
- **Use alpha borders on colored surfaces.** Use a translucent black border so it works on any background. Swap #e5e5e5 borders for rgba(0,0,0,0.1) (or white at low alpha in dark mode). On a colored surface a gray border looks dirty; an alpha border takes on the surface's hue and stays subtle everywhere.
- **Fade the edges of scrolling areas.** Content fades out at the edges, hinting there is more to scroll. Apply mask-image: linear-gradient(to right, transparent, #000 24px, #000 calc(100% - 24px), transparent) to the scroll container. Hide the fade on the side you're already scrolled to.
- **Use tabular numbers for values that change.** Every digit gets the same width, so counters and prices stay still. Add font-variant-numeric: tabular-nums to anything that changes: timers, prices, counters, table columns. Proportional digits (a narrow 1, a wide 0) make the text shimmy on every update.
- **Optically center play buttons.** Nudge a triangle right of true center so it looks centered. A play triangle's visual weight sits left of its bounding box, so mathematically centered looks off. Shift it right by about 6-10% of the button width (or center on the triangle's centroid). The same applies to arrows and odd-shaped icons.
- **Balance headlines so no word sits alone.** Spread a headline's words evenly across its lines. Add text-wrap: balance to headings (and text-wrap: pretty to paragraphs). The browser evens out line lengths, so no single word dangles on the last line.
- **Add a dark mode with a sun-to-moon switch.** Light and dark themes, switched by a glass knob where the moon eclipses the sun. Define every colour as a CSS variable and give dark mode its own set (not an inverted copy: lift surfaces in steps, soften white text to about #ededeb, and use alpha borders). Start from prefers-color-scheme, save the person's choice on the device, and apply it in a tiny script in <head> so the first paint is already right. The switch: a track with a faint sun at one end and a faint moon at the other, and a clear glass knob (a soft top sheen, a bright rim, a light backdrop blur) that squashes a little when pressed. Inside the knob the moon eclipses the sun, all drawn from one number from 0 to 1: the rays fold away and the sun warms to gold, the moon's disc slides over it, a diamond-ring flash fires as the last of the sun goes, the knob darkens around a thin glowing corona ring that holds for about half a second, then the ring opens into the crescent moon. Going back plays it in reverse. Drive it with a pace (fast glide, slow hold at totality, a spring to land) rather than a fixed curve, so a reverse or a drag mid-way stays smooth. Flip the page's theme at the edge of totality with no page fade, and never put a colour transition on every element (on a big page that runs at a few frames a second). Let people drag the knob to scrub it, use role="switch" with aria-checked, and jump straight to the end under reduced motion. Based on Apoorv Darshan's Eclipse toggle (MIT). Copy it: https://www.swondon.com/skills/website-polish-checklist/sky-switch.ts
- **Give backgrounds texture.** Textured backgrounds give a page depth and character. Pick one texture per surface and keep it quiet behind text. Most can be done in CSS or a small SVG filter, so they cost almost nothing to load.
  - **Felt.** Soft fibrous noise, like a pool table. An SVG feTurbulence (fractalNoise, high frequency) blended over a flat color at low opacity.
  - **Fluted glass.** Vertical ribs that refract what's behind. A repeating-linear-gradient of light and dark bands over a blurred, colorful layer. Add backdrop-filter: blur for real glass.
  - **Thermal gradient.** Heat-map colors: blue to purple to orange to yellow. Layered radial-gradients in a thermal palette, slowly drifting. Keep text on the calm areas.
  - **Speckled graphite.** Dark gray with fine light flecks. A dark base with high-frequency noise thresholded into specks (feComponentTransfer), at low opacity.
  - **Single-hue landscape.** Layered hills in shades of one color. Stacked SVG ridges, each a step lighter as they recede. One hue keeps it calm and on-brand.
  - **Grainy gradient.** A smooth gradient with film grain on top. A colorful gradient with an SVG noise layer at 15-30% opacity using mix-blend-mode: overlay. The grain also hides color banding.
  - **Dithered image.** Images in a few colors with a dot pattern. Render the image through ordered (Bayer) or error-diffusion dithering into 2-4 colors, on a canvas or at build time.
  - **Contour lines.** Topographic lines like a map. Concentric wavy SVG paths, or a marching-squares pass over noise. Thin strokes at low contrast.
  - **Cloudy sky.** Soft clouds on a blue sky. Blurred white radial-gradients over a sky gradient, drifting slowly. Or SVG turbulence thresholded for puffier clouds.
  - **Pixel mosaic.** A grid of colored squares. A small canvas or a grid of cells in a limited palette, scaled up with image-rendering: pixelated.
  - **Stippled gradient.** A gradient made of dots that get denser. A radial-gradient dot pattern whose dot size grows across the surface, or a mask over a dot grid.
  - **Blurred photo.** A photo blurred into soft color. Use a photo with filter: blur(40px) and slight saturation. It gives real-world color without competing with text.
  - **Impressionist painting.** Visible brush strokes, like Monet. A painting (public domain) or generated strokes: many small rotated ellipses in nearby colors.
  - **ASCII and pixel art.** Shading made of text characters. Map brightness to characters such as " .:-=+*#%@" in a monospace grid, on a canvas or pre-rendered.

## Navigation and input

- **Add a command menu.** Press ⌘K to search and run any action. A keyboard-first palette (cmdk is a good library) that searches pages and actions with fuzzy matching. Open with ⌘K / Ctrl+K, arrow to move, Enter to run.
- **Show keyboard shortcut hints.** The shortcut sits next to the action it triggers. Put small <kbd> hints in menus and tooltips (for example "Save ⌘S"). People learn shortcuts by seeing them where they already click.
- **Keep submenus open with a safe triangle.** Moving diagonally to a submenu doesn't close it. While the pointer moves inside the triangle between it and the open submenu, keep the submenu open instead of switching to the hovered row. Amazon's mega menu made this famous.
- **Enlarge small tap targets.** The tappable area is bigger than the icon you see. Extend the tap area past the visible icon to at least 44x44px with padding or a ::before pseudo-element. Small icons stay small, but taps don't miss.
- **Respect safe-area insets.** Keep content clear of the notch and the home bar. Add viewport-fit=cover to the viewport meta and pad edges with env(safe-area-inset-top/bottom/left/right), especially for fixed headers, tab bars and bottom buttons.
- **Autofill one-time codes.** The SMS code fills itself in from the keyboard. Use <input autocomplete="one-time-code" inputmode="numeric">. iOS and Android offer the code from the message above the keyboard. Use one field, not six boxes.
- **Give header links their own pages.** Header links go to real pages, not jumps down one long page. Give each section its own URL so it can be linked, indexed and given its own title. Anchor jumps to the same page confuse the back button.
- **Let visitors ask AI about the site.** Visitors ask questions and get answers from your own content. An input that sends the question plus your site's content (or a retrieval index of it) to a model, and streams an answer with links. Show a few suggested questions to start.

## Launch basics

- **Design for every screen size.** Layouts reflow cleanly on small screens. Design mobile first and test at 360, 390, 768 and 1280px. No horizontal scroll, readable text without zoom, and tap targets of 44px.
- **Meet color contrast ratios.** Text is readable: at least 4.5:1 against its background. Check with a contrast tool. Body text needs 4.5:1, large text 3:1 (WCAG AA). Light gray on white usually fails.
- **Write alt text for every image.** Describe images for screen readers and search. Give meaningful images an alt that says what they show in context. Decorative images get alt="".
- **Add a custom 404 page.** A helpful dead end with a way home. Keep the site's header, say plainly the page doesn't exist, and offer search or a few popular links. A little personality helps.
- **Give every page its own title.** Each page has its own tab and search title. Set a unique <title> per page, about 50-60 characters, with the page topic first and the brand last.
- **Give every page its own description.** Each page has its own search snippet. Write a unique meta description per page, about 150-160 characters, that says what the page offers.
- **Add a link preview image.** Links show a proper preview card when shared. Add og:title, og:description and a 1200x630 og:image (plus twitter:card = summary_large_image). Generate per-page images if you can.
- **Add a full favicon set.** A crisp icon at every size, light and dark. Ship favicon.ico (32px), an SVG icon (which can switch for dark mode), apple-touch-icon.png (180px) and a web manifest with 192 and 512px icons.
- **Add robots.txt.** Tells crawlers what to index. Serve /robots.txt that allows what should be indexed, blocks admin and private paths, and points to the sitemap.
- **Add sitemap.xml.** A list of every page for search engines. Generate /sitemap.xml at build time with every public URL and its last-modified date, and submit it in Search Console.
- **Add a thank-you page.** Confirm the action and say what happens next. After a form or purchase, show a page that confirms it worked, says what happens next and when, and offers a next step.
- **Show a real contact address.** A real address and email build trust. Show a physical or mailing address and a monitored email. Required for some businesses and for email marketing.
- **Install analytics.** Know what people actually do on the site. Install a privacy-friendly analytics tool (PostHog, Plausible, Vercel Analytics) and track the few events that matter, such as sign-ups and CTA clicks.

## Copy

- **Write specific headlines.** Say exactly what it does, not a vague slogan. Name the thing, who it's for, and the result. Specific beats clever.
- **Make body text support the headline.** The paragraph proves the headline's promise. The first line under a headline should back it up with a how or a proof, not start a new idea.
- **Lead with benefits, then features.** Lead with what people get, then how. Say the outcome first ("Never miss a bill"), then the feature that delivers it ("Automatic reminders").
- **Back every claim with proof.** Show evidence: numbers, logos, quotes, screenshots. Back each claim with something checkable: a customer quote with a name, a real metric, a logo, a demo.
- **Answer the main objection before the call to action.** Answer the main worry right before asking. Next to the button, answer the biggest doubt: "No credit card needed", "Cancel anytime", "Free for 14 days".
- **Put the call to action above the fold.** The main action is visible without scrolling. Put the primary button in the first screen on common laptop and phone sizes. Check at 1280x720 and 390x844.
- **Keep the call to action visible on mobile.** On phones the main action stays at the bottom. On small screens, pin the primary button to the bottom with safe-area padding, once the hero's button has scrolled away.
- **Keep one to three points per section.** More points than that and none of them stick. If a section has five points, split it or cut to the strongest three.
- **Break up long blocks of text.** Short paragraphs, lists and headings, not walls. Keep paragraphs to 2-4 lines on desktop, use lists for parallel items, and add subheadings people can skim.
- **Write for skimmers.** Skimmable in five seconds: big point first, short words. Front-load sentences, bold the key phrase, use plain words and one idea per line. Assume nobody reads past the first sentence.
- **Cut needless information.** If it doesn't help the reader decide, delete it. Read each sentence and ask what the reader loses without it. Cut history, filler and repeated points.
- **Cut antitheses and aphorisms.** Drop "It's not X, it's Y" and slogan-like lines. Rewrite "It's not a tool, it's a movement" into a plain statement of what it is.
- **Remove em dashes.** Use commas and full stops; heavy em dashes read as AI. Rewrite sentences joined with — into two sentences or use a comma. Text full of em dashes now reads as machine written.

## Legal and trust

- **Add a privacy policy.** Publish one and link it everywhere data is collected. Link it in the footer, on sign-up and next to every form.
- **Add terms of service.** Publish one and accept it at sign-up. Link it at sign-up with clear wording such as "By creating an account you agree to the Terms".
- **Add a refund policy.** Say plainly when and how people get money back. State the window, the conditions and how to ask. Link it at checkout.
- **Add a cookie policy.** List the cookies you set and why. A table of cookie name, purpose, provider and lifetime, linked from the cookie banner.
- **Show a cookie banner where required.** Ask before setting non-essential cookies. Where required (EU/UK), show Accept and Reject with equal weight, and don't load analytics or ad cookies until accepted.
- **Ask for clear consent on forms.** Consent boxes start unchecked and say exactly what they mean. Never pre-tick marketing consent, keep it separate from terms acceptance, and record when consent was given.
- **Check age where required.** Check age before age-restricted content or sign-up. Gate alcohol, gambling and similar content, and get parental consent where the law requires it (for example under-13s in the US).
- **Add an unsubscribe link to every email.** Every marketing email has a one-click unsubscribe. Include a visible footer link and the List-Unsubscribe header (Gmail and Yahoo require one-click unsubscribe for bulk senders).
- **Let people request data deletion.** People can ask to have their data deleted. Offer a delete-account button or a clear email path, and actually delete (or anonymise) within the legal window.
- **Collect only the data you need.** Every field you ask for has a clear reason. Every field costs conversions and adds risk. Drop phone, birthday and address unless the product truly needs them.
- **Audit third-party scripts and SDKs.** Remove scripts you don't need; they slow the site and leak data. List every third-party script, what it collects and its performance cost. Remove unused ones and load the rest after interaction.
- **License your fonts and images.** Own the rights to every font and image you use. Check font licences cover web use, and use licensed, public-domain or your own images. Keep a record of each licence.
- **Remove hidden fees.** The price shown is the price paid. Show the full total, including fees and taxes where you can, from the first price people see. Surprise fees at checkout kill trust and are illegal in places.
- **Remove fake reviews.** Only real reviews from real customers. Delete invented or incentivised-but-undisclosed reviews. Fake reviews are illegal in the US (FTC rule, 2024) and the EU.
- **Remove unsupported claims.** Don't say "#1" or "best" without proof. Every claim (fastest, #1, trusted by thousands) needs a source you can show, or it goes.

## Speed

- **Show cached data while refreshing it.** Show what you have instantly, then refresh it quietly. Render the last known data at once and fetch fresh data in the background (SWR, TanStack Query, or the Cache-Control: stale-while-revalidate header). Swap in the new values when they arrive.
- **Pre-render the next page.** Pages are built ahead of time, so they appear instantly. Render pages at build time (static generation) or prefetch and prerender on hover with the Speculation Rules API. Clicking then shows a finished page.
- **Compress API responses.** Gzip or Brotli shrinks JSON by about 80%. Turn on Brotli or gzip for application/json on the server or CDN, and don't return fields the client doesn't use.
- **Batch database writes.** Save many rows in one query, not one at a time. Insert many rows in one statement or a transaction (INSERT ... VALUES (...), (...)). One round trip per row is often 100x slower.
- **Remove single points of failure.** One slow service shouldn't stall everything. Run independent calls in parallel, add timeouts and fallbacks, and cache results from slow dependencies.
- **Cache rendered pages.** Serve built HTML from a cache instead of rebuilding it for every visit. Serve static or cached HTML from a CDN (static generation, ISR, or Cache-Control with s-maxage) instead of rendering on every request.

## Security

- **Keep .env files out of Git.** Secrets stay out of the repo. Put .env* in .gitignore, commit only .env.example with names, and rotate any key that was ever pushed. Turn on GitHub secret scanning.
- **Keep secret keys out of the frontend.** Secret keys live on the server, never in browser code. Anything shipped to the browser is public. Call paid or private APIs from a server route that holds the key, and expose only publishable keys.
- **Turn on row-level security.** The database only returns rows the user owns. Enable RLS on every table (for example in Supabase) with policies like user_id = auth.uid(), so a bug in app code can't leak other users' data.
- **Check permissions on the server.** The server checks who can do what, every time. Hiding a button isn't security. Every API route must check the user's session and role before acting.
- **Rate-limit endpoints.** Too many requests get turned away. Limit requests per IP or user on login, sign-up, AI and email endpoints (for example 10 per minute) and return 429.
- **Use parameterized SQL queries.** User input never becomes part of the SQL itself. Never build SQL with user input in the string. Use placeholders ($1, ?) or a query builder so input can't become code.
- **Validate all input.** Check every input's type, length and format on the server. Validate with a schema (zod, valibot) at the API boundary and reject anything that doesn't fit, even if the frontend validated too.
- **Set a strict CORS policy.** Only your own sites can call your API from a browser. Set Access-Control-Allow-Origin to your exact domains, not *, especially on endpoints that use cookies.
- **Verify emails at sign-up.** Confirm the email belongs to the person signing up. Send a verification link or code and limit what unverified accounts can do. It stops fake and stolen-address sign-ups.
- **Validate file uploads.** Check file type, size and content before storing it. Check the real type from the file's bytes (not the extension), cap the size, rename files, store them off your web root, and scan if you can.

