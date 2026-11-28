# Curated security context catalog

The committed task changes add a curated pt-BR set of malware and virus concepts, attack classes, shared defensive practices, and four OWASP reference matrices. They also correct RBAC enforcement to point at `middleware` while preserving the Chain of Responsibility relation. The coder reports `npm run validate` passed and deterministic security checks passed; the focused entity test still fails on the expected technique count because unrelated working-tree changes add four techniques, so that suite was not clean. This pass checks the task commits from `437675bd89e4b051f80c28ab172851a2c6e3e6`; unrelated uncommitted product changes were excluded.

Watch for: **confirmed** the implementation does not add the required security-flow or technique references, leaving the new defenses disconnected from the flow's artifacts and decision points; **confirmed** `botnet` is categorized as malware even though its own definition describes a controlled set of compromised devices, which blurs malware families, attack/threat concepts, and infrastructure; **likely** several source entries are too broad to support the specific mitigation claims published in the notes, despite the recorded verification date.

**Verdict**: NEEDS_CHANGES

## High-level view

The content boundary is appropriately curated and defensive. The four matrices record one edition and verification date each, and the RBAC correction uses `[[middleware|Middleware]]` without relabeling `chain_of_responsibility`; existing ABAC, ACL, anti-corruption-layer, and Middleware notes are unchanged in the task commits.

The main integration gap is structural. New notes link generically to `seguranca`, but the task adds no techniques and no references in `content/guide/demandas/seguranca.yaml`, so a reader cannot reach these concepts from the flow's existing artifacts or decision points as required by the approved spec.

The catalog also needs a taxonomy and evidence pass before approval. `botnet` is represented as malware although it is a coordinated set of compromised hosts, and broad glossary/topic sources do not clearly support all the concrete prevention, detection, containment, and recovery guidance attached to individual notes.

<details>
<summary>Issues (3)</summary>

1. **Disconnected security-flow integration** — **confirmed**: the task commits add no `content/guide/demandas/seguranca.yaml` or technique changes, while the spec requires applicable defenses to reference the flow's existing artifacts or decision points. Add only the minimal valid technique/flow references, or revise the approved scope with an explicit decision.
2. **Botnet taxonomy conflates threat and malware** — **confirmed**: `botnet.md` defines a coordinated set of compromised devices but tags it `categoria:malware`, which conflicts with the requested distinction between malware families, attack techniques, and defensive practices. Reclassify it under an allowed threat/attack concept or document why the curated taxonomy treats botnet as a malware behavior without implying that the botnet itself is malware.
3. **Evidence does not match note-level claims** — **likely**: notes such as `ransomware.md` cite the broad CISA cyber-threats topic page, while `rootkit.md`, `trojan.md`, and `worm.md` cite NIST glossary entries and then add multiple concrete controls. Replace broad sources with specific official guidance or add source entries that support each prevention, detection, containment, and recovery claim, retaining the 2026-11-28 verification date only for pages actually checked.

</details>

<details>
<summary>Details</summary>

### Curated taxonomy and defensive safety

The selection is explicitly non-exhaustive and the notes avoid payloads, reproducible exploitation, evasion, and absolute protection claims. The virus note distinguishes a computer virus from malware generally. The attack notes remain defensive and use safe controls such as parameterized queries, destination restriction, least privilege, and controlled testing.

`botnet.md` is the exception in the taxonomy. Its definition is “Conjunto de dispositivos comprometidos sob controle coordenado de terceiros,” which describes an infrastructure or threat construct rather than malicious code. The `categoria:malware` tag therefore makes the requested distinction less reliable for readers filtering the catalog. The note should either use an existing attack/threat classification that matches the repository model or explain the deliberate behavior-level treatment and avoid presenting botnets as a malware family.

### OWASP matrices and navigation

The four matrices contain ten rows each and use official-looking identifiers and titles for Top 10 2025, API Security Top 10 2023, LLM Applications 2026, and Mobile Top 10 2024. The final commit changed mapped defense values to canonical wikilinks and added direct OWASP relations to the attack notes previously identified in the coder's review. Those earlier findings are acknowledged as addressed in the current content.

The matrices remain editorial Markdown tables, so their `defesa_ids` values are not independently schema-validated as structured fields. This is acceptable only if the repository's deterministic check extracts the wikilink targets; the review should retain that check as the source of truth and should not treat a passing general content validation as proof that every mapping is semantically direct.

### Security-flow topology

The approved design says applicable practices must reference `seguranca` and its existing artifacts or decision points, and it explicitly places technique additions and minimal demand references in the implementation plan. The task diff contains no change to `content/guide/demandas/seguranca.yaml` and no change to the techniques catalog. The notes' repeated sentence linking to `[[seguranca|Segurança]]` establishes a page reference, but it does not connect a defense to artifacts such as `achado_de_seguranca`, `classificacao_de_risco`, `contencao_de_seguranca`, or `teste_de_exploracao`, nor to a flow decision. This is a missing requirement, not a pre-existing concern in an unchanged line.

### Sources, dates, and technical accuracy

The verification date `2026-11-28` matches the environment date and is consistently recorded. The OWASP URLs use official domains, and the selected editions are stated in the source inventory and reference notes. The remaining evidence problem is granularity: a broad CISA topic URL and individual NIST glossary definitions can support a basic definition, but the notes also assert specific operational controls. Each such assertion needs a source that actually covers it, such as a specific CISA guidance page, NIST control/guidance page, or an ATT&CK software/technique page. The source inventory's generic candidate URLs are not evidence that every note-level claim was verified.

### Authorization semantics and validation

`rbac.md` now contains `[[middleware|Middleware]]` for enforcement and keeps `[[chain_of_responsibility|Chain of Responsibility]]` as composition. The task diff does not modify ABAC, Access Control List, `anti_corruption_layer`, or Middleware definitions. The coder's commit message reports `npm run validate` passed, deterministic security checks passed, and the focused content test passed; it also records the focused entity-count failure as caused by four unrelated working-tree techniques. No suites were re-run for this review.

</details>

<details>
<summary>File map</summary>

- `.kiro/specs/security-context-catalog/`: approved requirements, design, and task plan.
- `.agents/tasks/security-context-catalog/sources.md`: source inventory and verification claims.
- `content/pt-BR/fundamentals/patterns/*.md`: curated malware, attack, defense, and OWASP notes.
- `content/ids.lock.json`: stable IDs for the new concepts.
- `content/pt-BR/fundamentals/patterns/rbac.md`: RBAC enforcement relation correction.

Full diff: `git diff 437675bd89e4b051f80c28ab172851a2c6e3e6..HEAD` plus task-related uncommitted changes, if any.

</details>
