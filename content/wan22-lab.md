title: wan2.2-lab
description: Install and run the open-source Wan 2.2 video studio, MCP server and agent skill.

wan2.2-lab turns a topic into a short narrated film. Planning agents write the script and shots, Wan 2.2 renders the clips on cloud GPUs, and the last stage adds upscaling, narration, ambience and captions.

The [showcase page](/wan2.2-lab/) has the finished films and the measured benchmarks.

## Before you start

You need Python 3.11 or newer and `ffmpeg`. Live planning runs also need an `XAI_API_KEY`, because the default planner is Grok. You can try the pipeline without any key by using `--offline`.

## Install and open the studio

```bash
git clone https://github.com/ravikiran-pro/wan2.2-lab.git
cd wan2.2-lab
./scripts/setup-reels.sh
cp .env.example .env
# Add XAI_API_KEY=your-key to .env
./scripts/studio.sh
```

The studio opens at `http://127.0.0.1:4317`.

## Run it from the command line

```bash
# Uses local fixtures, no API key needed
.venv/bin/python -m reel_workflow "Earth before dawn" --seconds 60 --offline

# Plans with Grok
.venv/bin/python -m reel_workflow "Earth before dawn" --seconds 60
```

## Set up the GPUs

Full Wan2.2-A14B weights run on [Modal](https://modal.com), on an H100 or A100-80GB.

```bash
.venv/bin/modal setup
.venv/bin/modal deploy modal_app/wan_video.py
.venv/bin/modal deploy modal_app/image_gen.py
.venv/bin/modal deploy modal_app/post_finish.py
.venv/bin/modal deploy modal_app/tts_qwen.py
```

These are the costs measured on a warm H100 with the balanced 8-step profile:

| Step | Cost |
|---|---|
| One clip of about 5 seconds | $0.15 to $0.18 |
| FlashVSR 2x upscale, per clip | about $0.09 |
| Frame interpolation to 24fps, per clip | $0.001 to $0.006 |
| Narration for 12 shots | about $0.02 |

Kaggle's free T4 GPUs can render drafts with the smaller Wan2.2-TI2V-5B model.

## Make a film in the studio

1. Select **New workflow** and set a name, a topic and a length between 15 and 120 seconds.
2. Review the script, the critic's notes and the mode for each scene. Use image-to-video for recurring characters and text-to-video for scenery.
3. For image-to-video projects, generate the keyframes.
4. Choose a voice and an ambience.
5. Choose the render profile and the aspect ratio, then generate the video.

## Use it from an agent

The skill and the MCP server work on their own, without the studio or a Modal account.

Install the skill:

```bash
npx -y skills add ravikiran-pro/wan2.2-lab --skill wan22
```

Or add the MCP server to your client:

```json
{
  "mcpServers": {
    "wan22": {
      "command": "/path/to/wan2.2-lab/.venv/bin/python",
      "args": ["/path/to/wan2.2-lab/reel_workflow/wan22_mcp.py"]
    }
  }
}
```

The server can validate prompts, build image-to-video prompts, compose negative prompts, check a shot list before you pay for GPU time, and inspect a finished clip.

## Limits

- The A14B models produce silent video. Narration and ambience are mixed in afterwards.
- One frame cannot show several people speaking at once.
- Close hand movements, such as passing a cup, sometimes morph.
- The 8-step profile costs about a fifth as much as the slower ones, but it reduces motion.

## Licence

Apache-2.0. The models it uses have their own licences, which are listed in the [repository README](https://github.com/ravikiran-pro/wan2.2-lab#license).
