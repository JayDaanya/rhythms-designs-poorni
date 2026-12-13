# 31st: The Final Battle — New Year's Eve invite video

Team Baahubali vs Team KGF. 90 seconds, 1080x1920 (vertical, for WhatsApp).

- `31st-The-Final-Battle-Invite.mp4`: the finished video
- `video.html` / `video.js`: the animation (open `video.html` in a browser to preview it live)
- `audio.py`: builds the original soundtrack, timed to the cues in `video.js`
- `render.js`: renders the frames with Playwright and encodes them with ffmpeg

To change names, titles or jokes, edit the `BAAHU` and `KGF` lists at the top of `video.js`, then run:

    node render.js && python3 audio.py
    ffmpeg -y -i out/video_silent.mp4 -i out/soundtrack.wav -c:v libx264 -preset slow -b:v 1900k \
      -maxrate 2600k -bufsize 5200k -pix_fmt yuv420p -c:a aac -b:a 160k -movflags +faststart \
      -shortest 31st-The-Final-Battle-Invite.mp4

## Adding your own music

`31st-The-Final-Battle-Invite-SFX-only.mp4` keeps only the booms, hits and fireworks, so a music
track can be laid under it in a phone editor (CapCut, InShot, etc.). Rebuild it with
`SFX_ONLY=1 python3 audio.py`. Suggested music changes:

| Time      | Scene                                   | Music                      |
|-----------|-----------------------------------------|----------------------------|
| 0:00–0:14 | Intro, "the score?"                     | Slow, tense build          |
| 0:14–0:18 | Team Baahubali reveal                   | Baahubali theme            |
| 0:18–0:22 | Team KGF reveal                         | KGF theme                  |
| 0:22–0:41 | Baahubali warrior cards                 | Baahubali theme            |
| 0:41–1:00 | KGF warrior cards                       | KGF theme                  |
| 1:00–1:12 | Trash talk + face-off                   | Either, or both mashed up  |
| 1:12–1:30 | Invite, dishwashing duty, fireworks     | The biggest, loudest part  |
