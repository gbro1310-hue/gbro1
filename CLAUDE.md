# Ordinary Lives — standing workflow

YouTube channel "Ordinary Lives" (@ordinarylivesshow, `UCLf4TvQz2Y-BOszEhhiN7Jw`): immersive second-person history of daily life.

## When the owner says «делай» (do it)

Run the whole pipeline without asking:

1. **Idea + script from vidIQ.** Use vidIQ (`youtube_video_idea`, `keyword_research`, `outliers`, `before_scripts_outlines_and_edits`, `before_stating_script_length`) for the topic and the script. If vidIQ has no credits, use its free script tools and write to its guidance; say so in the report.
2. **Voice:** ALWAYS and only the channel ElevenLabs voice `OEHTkiHZj6OczWZHu0Aj`, model `eleven_multilingual_v2` (through the proxy, `/with-timestamps`, speed .85). Never another voice.
3. **Animation:** made by Claude with Lemo-Opuscar (`/root/lemo-opuscar`; if missing, run the lemo-opuscar skill's `scripts/setup.sh` then `setup.sh deps`). **Default look = the flat 2D style of the channel's best Shorts** (flat shapes, faceless figures, dusk/night palette, big bold captions with the spoken word in gold, a hook headline at the top): copy `curfew-flat/` (canvas 2D `main.js`, renders in ~2 min) and adapt. Long renders run detached (`setsid nohup … & disown`) with a watcher.
   Titles in the style of the hits ("You Can't Leave This Town After Dusk", "A Boring Tuesday in a Roman Legion"): short, second person, no hashtags in the title.
4. **QC:** duration, −14 LUFS, a contact sheet; send the owner a 540p preview.
5. **Metadata from vidIQ:** title, description, hashtags, tags (`generate_titles`, `score_title`, etc.). Without credits, write them in `<project>/METADATA.md` and say so.
6. **Schedule through vidIQ** (`video_upload` → `social_post_draft_create` → `social_post_publish`):
   - **cadence (owner, 30 Nov 2026): 3 Shorts every day, and a long video every other day** (long days: 30 Nov, 2 Dec, 4 Dec, … — even-numbered days from 30 Nov);
   - slots (UTC): Shorts 06:30, 11:00, 17:00 (09:30, 14:00, 20:00 Moscow); long video 14:30 (17:30 Moscow); use what vidIQ (`subscriber_insights`) recommends when it has credits;
   - fill the next free slots, today first (check `social_post_list`); a slot already past is skipped, never reused;
   - the time must still be in the future when publishing (check `date -u` first);
   - public, category 27, English;
   - «делай» counts as approval to schedule; report links and times afterwards.
7. Do NOT reschedule an already scheduled YouTube video through vidIQ: it uploads a duplicate copy. Ask the owner to change it in YouTube Studio instead.

A daily scheduled task fires «делай» for the day's batch (3 Shorts, plus the long video on long days).

Commit the project folder (sources, not mp4) to the working branch.
