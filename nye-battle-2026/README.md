# 31st: The Final Battle — New Year's Eve invite video

Team Baahubali vs Team KGF. 90 seconds, 1080x1920 (vertical, for WhatsApp).

- `31st-The-Final-Battle-Invite.mp4`: the finished video
- `video.html` / `video.js`: the animation (open `video.html` in a browser to preview it live)
- `audio.py`: builds the original soundtrack, timed to the cues in `video.js`
- `render.js`: renders the frames with Playwright and encodes them with ffmpeg

The soundtrack is an original orchestral score (`score.py`): a heroic brass anthem for Team Baahubali,
a dark shehnai-and-low-brass swagger for Team KGF, and both themes together in the face-off. It is
rendered with FluidSynth and the FluidR3 General MIDI soundfont, then mixed with the trailer effects.

To change names, titles or jokes, edit the `BAAHU` and `KGF` lists at the top of `video.js`, then run:

    sudo apt-get install -y fluidsynth fluid-soundfont-gm && pip install mido numpy
    node render.js                                   # video frames -> out/video_silent.mp4, out/cues.json
    python3 score.py                                 # -> out/score.mid
    fluidsynth -ni -q -g 0.25 -r 44100 -F out/music.wav /usr/share/sounds/sf2/FluidR3_GM.sf2 out/score.mid
    SFX_ONLY=1 WITH_SCORE=1 python3 audio.py && python3 mix.py
    ffmpeg -y -i out/video_silent.mp4 -i out/soundtrack_score.wav -c:v libx264 -preset slow -b:v 1900k \
      -maxrate 2600k -bufsize 5200k -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart \
      -shortest 31st-The-Final-Battle-Invite.mp4

## Adding your own music

`31st-The-Final-Battle-Invite-SFX-only.mp4` keeps only the booms, hits and fireworks, so a music
track can be laid under it in a phone editor (CapCut, InShot, etc.). Rebuild it with
`SFX_ONLY=1 python3 audio.py`. Suggested music changes:

| Time      | Scene                                   | Music                      |
|-----------|-----------------------------------------|----------------------------|
| 0:00–0:14 | Intro, "the score?"                     | Slow, tense build          |
| 0:14–0:19 | Team Baahubali reveal                   | Baahubali theme            |
| 0:19–0:23 | Team KGF reveal                         | KGF theme                  |
| 0:24–0:41 | Baahubali warrior cards                 | Baahubali theme            |
| 0:41–1:00 | KGF warrior cards                       | KGF theme                  |
| 1:00–1:12 | Trash talk + face-off                   | Either, or both mashed up  |
| 1:12–1:30 | Invite, dishwashing duty, fireworks     | The biggest, loudest part  |
