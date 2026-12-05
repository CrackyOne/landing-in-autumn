# Put "Landing in Autumn" on GitHub and open it in VS Code

Account: **CrackyOne**. Suggested repo: `CrackyOne/landing-in-autumn` (private).

## Option A: Claude creates the repo for you (easiest)

1. Say yes in the project thread. Claude creates a private repo `landing-in-autumn` under CrackyOne and pushes README.md, .gitignore, BRIEF.md and HANDOFF.md.
2. On your computer, open VS Code.
3. Press `Ctrl+Shift+P` (Mac: `Cmd+Shift+P`), type **Git: Clone**, press Enter.
4. Choose **Clone from GitHub**, sign in as CrackyOne if asked, and pick `CrackyOne/landing-in-autumn`.
5. Choose a folder to save it in (for example `Documents`), then click **Open** when VS Code asks.

## Option B: Do it yourself from VS Code

1. Download the `landing-in-autumn` folder from the project files to your computer.
2. In VS Code: **File > Open Folder…** and pick that folder.
3. Click the **Source Control** icon on the left (the branch symbol), then **Publish to GitHub**.
4. Sign in as CrackyOne, choose **Publish to GitHub private repository**, and tick all files.

## Day-to-day in VS Code

- After changing files: Source Control tab > type a short message > **Commit** > **Sync Changes**.
- To get changes Claude pushed: click **Sync Changes** (or the circular arrows at the bottom-left).

## Before you start

- Install Git: https://git-scm.com/downloads (VS Code will prompt if it is missing).
- Big video/audio files are ignored by Git on purpose (GitHub rejects files over 100 MB). Keep the originals backed up in a separate folder or cloud drive, and copy them into `assets/` on the presentation PC.
