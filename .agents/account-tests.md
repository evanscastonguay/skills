# Account tests

Install routes only the maintainer can test, because they need the maintainer's own accounts. Run them against the latest release, in this order, and skip any app without an account. Report each result to the agent, which fills in the Result column and turns passes into **Verification records** in ADR 0004.

Use a new chat for every prompt. The two plain prompts must not start a step:

- **Plain 1:** "Before I change anything, help me understand how this project is organised."
- **Plain 2:** "Let's plan how to build a CSV export."

Zips come from the [latest release](https://github.com/evanscastonguay/skills/releases/latest).

| # | App | Do | Pass when | Result |
| --- | --- | --- | --- | --- |
| 1 | claude.ai | Customize > Plugins > Add > Add marketplace, `evanscastonguay/skills`, install `problem-solving` | 7 skills listed | |
| 2 | claude.ai | Plain 1, then Plain 2 | no step starts | |
| 3 | claude.ai | Type `/s1`, note what the menu offers, start s1-explore | it asks what to explore | |
| 4 | claude.ai | Remove the plugin; Customize > Skills > upload `s3-define.zip`. Note the plan (Free or paid) | accepted, no "Unexpected key" | |
| 5 | Anthropic directory | <https://claude.ai/directory/manage>, Submit new, Plugin bundle, `evanscastonguay/skills` path `plugins/problem-solving`; choose **Validate only**, never submit | no errors | |
| 6 | ChatGPT | Upload `problem-solving-<version>.zip` under Plugins | 7 skills listed | Pass (0.6.2, web, 2026-11-30): 7 skills, all on |
| 7 | ChatGPT | Plain 1, then Plain 2 | no step starts | |
| 8 | ChatGPT | Type `@`, note what the menu offers, start s1-explore | it asks what to explore | Fail (0.6.2): `@Problem Solving` then asking for s2-clarify gave "s2-clarify wasn't available to load" (#65). A standalone `s1-explore-root.zip` upload was accepted and usable |
| 9 | OpenAI directory | <https://platform.openai.com/plugins>, upload the plugin zip, Skills only; read the scan, never submit | no flag on `disable-model-invocation` | |
| 10 | Cursor | Customize > Plugins > From GitHub Repository, `evanscastonguay/skills`; type `/s1` | steps appear in the `/` menu (an open Cursor bug may hide them) | |
| 11 | VS Code | **Chat: Install Plugin from Source**, `evanscastonguay/skills`; type `/s1`, then Plain 1 | menu offers `problem-solving:s1-explore`; Plain 1 starts no step | |
| 12 | Gemini, Microsoft Copilot, Perplexity, Notion, Grok | Upload `s1-explore.zip`, or `s1-explore-root.zip` if refused | accepted; note which layout | |
