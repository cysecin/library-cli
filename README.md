# @cysecin/library — Post-MCP Agent & Developer Toolkit (MIT)

Query **CysecIn Library** from your terminal, AI coding agent, browser agent, or scripts without bloated tool schemas or hallucinated security claims.

## Included Surfaces (One Shared API)
1. **CLI (`cysecin`)** — `cysecin rules --who small,health,cards --json`, `cysecin compare --topic endpoint --size S --json`, `cysecin rfp`, `cysecin cost`
2. **Portable Agent Skill (`skill/SKILL.md`)** — drop into Antigravity, Claude Code, Codex, Cursor, or Gemini CLI
3. **Code Mode SDK (`src/cysecin-library.mjs`)** — zero-dependency ESM client
4. **Chrome WebMCP (`webmcp/library-webmcp.js`)** — browser-native `document.modelContext.registerTool` integration
5. **Discovery & Partner Embed (`openapi.json`, `agent-card.json`, `opensearch.xml`, `cysecin-library-embed.js`)**
