# Open tasks

- Production cutover: publish the Lovable app, then point the intended public address at it. The source references `flyaroundbkk.vercel.app`, but the archive includes no DNS or hosting-account access.
- Optional progress marker: the scene can call `/mark/*.txt` only when a host-injected `self.va` flag is enabled; the archive includes no handler, so its original use is unconfirmed.
- Interaction verification: the preview's headless browser renders the 3D scene, but times out on button actions afterwards; retry the weather, destination, and landmark checks in a standard browser.