// What to go and get. Printed after every run, most useful first.
export function stillNeeded({ biz, media, logo, coloursAre, needs, headline }) {
  const out = [...needs], shots = media.photos.length + media.pairs.length;
  if (!biz.phone) out.push('Phone number. Without it there is no tap to call. Add "Phone: ..."');
  if (!media.pairs.length) out.push(`Before and after photos of the same spot. ${shots ? "There are photos here but no matching pair" : "Nothing sells this work better"}. Name them "before-driveway.jpg" and "after-driveway.jpg".`);
  if (shots < 4) out.push(`${shots ? "More photos" : "Photos"} of their own jobs, crew or truck. ${shots ? `There are ${shots}` : "There are none"}, and four or more opens up the photo design.`);
  if (!biz.reviews.length) out.push('Two or three real reviews, word for word. Add lines like: Review: "text" - Name (Google)');
  if (!biz.services.length) out.push('The services they sell. Add "Services: ..."');
  else if (biz.services.length < 3) out.push("More of their services, if they sell more than this.");
  if (!biz.area.length) out.push('The towns they cover. Add "Service area: ..."');
  if (!logo) out.push('Their logo, as a PNG or SVG. Add "Logo: file name", or put logo.png in the photo folder.');
  if (coloursAre === "ours") out.push('Their colours. These are ones we picked. Add "Colours: navy, #e8792b"');
  if (!biz.hours.length) out.push('Hours. Add "Hours: ..."');
  if (!biz.about) out.push('A line about who they are, in their words. Add "About: ..."');
  if (!biz.headline) out.push(`A headline in their own voice, if they have a saying. The page says "${headline.join(" ")}" for now. Add "Headline: ..."`);
  return [...new Set(out)];
}
/** What we told them we would do, next to what is on the page. */
export function promises({ biz, media }) {
  const have = [[/before.{0,8}after/i, media.pairs.length], [/photo|picture|gallery|their work/i, media.photos.length + media.pairs.length], [/quote|form|estimate/i, true], [/tap to call|click to call|phone|call button/i, biz.phone], [/review/i, biz.reviews.length], [/area|towns/i, biz.area.length || biz.areaPhrase], [/hours/i, biz.hours.length], [/services/i, biz.services.length], [/phone friendly|mobile|works on (a )?phones?/i, true]];
  return biz.promised.flatMap(p => p.split(/\s*[,;]\s*/)).filter(Boolean).map(what => { const hit = have.find(([re]) => re.test(what)); return { what, state: !hit ? "check by eye" : hit[1] ? "on the page" : "NOT on the page" }; });
}
