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
