# Install app and browser-test dependencies
npm ci

# Install OpenSpec
npm install -g @fission-ai/openspec@latest
openspec config set telemetry.enabled false
openspec init --tools github-copilot