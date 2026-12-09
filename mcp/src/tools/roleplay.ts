// SPDX-License-Identifier: MIT
// Tool `roleplay` and the prompts simulate_rite, simulate_conversation and mock_interview (spec servidor-mcp, task 11).
// The tool returns persona, script, rules and feedback criteria curated from the kit; the prompts are the same modes as
// commands of the client, asking the model to call the tool and play the part.
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { Content } from '../content.js';
import { LOCALES } from '../format.js';
import { lookup } from '../index-search.js';
import type { ProfileStore } from '../profile.js';
import { playConversation, playInterview, playRite, SEGMENTS, type Segment } from '../roleplay.js';
import type { StarHint } from '../star-hint.js';
import { failure, success } from './result.js';

const Id = z.string().regex(/^[a-z0-9_-]{1,80}$/);
const SEGMENT_IDS = Object.keys(SEGMENTS) as [Segment, ...Segment[]];

/** Descriptions of the prompts, also shown on the MCP page of the site. */
export const PROMPT_DESCRIPTIONS = {
  simulate_rite: 'Practice a rite of the kit (retrospective, planning, refinement, post-mortem…) with the model playing the other participants.',
  simulate_conversation: 'Practice a conversation with a role (manager, PM, QA, tech lead, stakeholder…) about a topic of yours.',
  mock_interview: 'Practice an interview for a position and level, in a selection stage of the kit, at a fictitious company.',
} as const;

export const ROLEPLAY_DESCRIPTION =
  'Play a part with the Software Engineering Kit as script, for practice: mode rite (refinement, planning, daily, review, ' +
  'retrospective, post-mortem, PI Planning, architecture review, war room and other rites), mode conversation (you play a ' +
  'role such as PM, tech lead, QA, SRE, engineering manager or stakeholder, about a topic of the user) or mode interview ' +
  '(a position and level, in the selection stages of the kit, at a fictitious company of a segment and size). Returns ' +
  'the persona, the script, rules to keep the part and the criteria for the final feedback, with links to the kit.';

export function registerRoleplay(server: McpServer, content: Content, profiles: ProfileStore, star: StarHint): void {
  server.registerTool(
    'roleplay',
    {
      title: 'Role play from the kit',
      description: ROLEPLAY_DESCRIPTION,
      inputSchema: {
        mode: z.enum(['rite', 'conversation', 'interview']).describe('rite, conversation or interview.'),
        rite: z.string().min(2).max(80).optional().describe('rite: id or name (rito_retrospectiva, planning, post-mortem…).'),
        user_role: Id.optional().describe('rite: role the user plays; default: the saved profile.'),
        role: Id.optional().describe('conversation: role you play (pm, tech_lead, qa, sre, gerente_de_engenharia, stakeholder…).'),
        topic: z.string().min(3).max(300).optional().describe('conversation: what the conversation is about, in the words of the user.'),
        demand: Id.optional().describe('conversation: limit the questions of the role to one demand (feature, incidente…).'),
        position: Id.optional().describe('interview: position id (engenheiro_de_software…); default: the saved profile.'),
        level: Id.optional().describe('interview: level (junior, pleno, senior, staff…); default: the saved profile.'),
        stage: Id.optional().describe('interview: selection stage (entrevista_tecnica, system_design, entrevista_comportamental…).'),
        segment: z
          .enum(SEGMENT_IDS)
          .default('software-saas')
          .describe(`interview: segment of the fictitious company: ${SEGMENT_IDS.join(', ')}.`),
        size: z.enum(['startup', 'pequena', 'media', 'grande']).optional().describe('interview: size of the company; default: the saved profile, else media.'),
        locale: z.enum(LOCALES).default('en').describe('Content language: pt-BR or en.'),
      },
      annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true },
    },
    async (args) => {
      try {
        const [guide, manifest] = await Promise.all([content.guide(args.locale), content.manifest(args.locale)]);
        const l = lookup(manifest);
        const profile = profiles.read();
        let play: ReturnType<typeof playRite>;
        if (args.mode === 'rite') {
          if (!args.rite) return success(`rite needs a rite: ${guide.rites.map((r) => r.id).join(', ')}.`, {});
          play = playRite(guide, l, args.rite, args.user_role ?? profile.role);
        } else if (args.mode === 'conversation') {
          if (!args.role || !args.topic) return success('conversation needs the role you play and the topic.', {});
          play = playConversation(guide, l, (await content.flows(args.locale)).flows, args.role, args.topic, args.demand, {
            position: profile.position,
            level: profile.level,
          });
        } else {
          const position = args.position ?? profile.position;
          if (!position) return success('interview needs a position (or a position saved in the profile); use search with type cargo.', {});
          const size = args.size ?? (['startup', 'pequena', 'media', 'grande'].includes(profile.size ?? '') ? (profile.size as string) : 'media');
          play = playInterview(guide, l, args.locale, position, args.level ?? (args.position ? undefined : profile.level), args.stage, args.segment, size);
        }
        if (typeof play === 'string') return success(play, { found: false });
        return star.after(success(play.text, { mode: play.mode, subject: play.subject }), true);
      } catch (error) {
        return failure(error);
      }
    },
  );

  const ask = (text: string) => ({ messages: [{ role: 'user' as const, content: { type: 'text' as const, text } }] });
  server.registerPrompt(
    'simulate_rite',
    {
      title: 'Simulate a rite',
      description: PROMPT_DESCRIPTIONS.simulate_rite,
      argsSchema: { rite: z.string().min(2).max(80).describe('Rite id or name.'), user_role: Id.optional().describe('Role you play.') },
    },
    ({ rite, user_role }) =>
      ask(
        `Call the sek-mcp tool roleplay with mode rite, rite "${rite}"${user_role ? `, user_role "${user_role}"` : ''} and the locale of this conversation, then play the rite with me following the script, the rules and the feedback criteria it returns.`,
      ),
  );
  server.registerPrompt(
    'simulate_conversation',
    {
      title: 'Simulate a conversation',
      description: PROMPT_DESCRIPTIONS.simulate_conversation,
      argsSchema: { role: Id.describe('Role the model plays.'), topic: z.string().min(3).max(300).describe('What the conversation is about.') },
    },
    ({ role, topic }) =>
      ask(
        `Call the sek-mcp tool roleplay with mode conversation, role "${role}", topic "${topic}" and the locale of this conversation, then play that role with me following the script, the rules and the feedback criteria it returns.`,
      ),
  );
  server.registerPrompt(
    'mock_interview',
    {
      title: 'Mock interview',
      description: PROMPT_DESCRIPTIONS.mock_interview,
      argsSchema: {
        position: Id.optional().describe('Position id; default: your profile.'),
        level: Id.optional().describe('Level; default: your profile.'),
        stage: Id.optional().describe('Selection stage (entrevista_tecnica, system_design…).'),
        segment: z
          .enum(SEGMENT_IDS)
          .optional()
          .describe(`Segment: ${SEGMENT_IDS.join(', ')}.`),
      },
    },
    ({ position, level, stage, segment }) => {
      const parts = [position && `position "${position}"`, level && `level "${level}"`, stage && `stage "${stage}"`, segment && `segment "${segment}"`].filter(
        Boolean,
      );
      return ask(
        `Call the sek-mcp tool roleplay with mode interview${parts.length ? `, ${parts.join(', ')}` : ''} and the locale of this conversation, then interview me following the script, the rules and the feedback criteria it returns.`,
      );
    },
  );
}
