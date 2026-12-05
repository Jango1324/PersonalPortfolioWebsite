import { plain } from '../line';
import { systemCommands } from './system';
import { fsCommands } from './fs';
import { easterEggCommands } from './easterEggs';
import {
  renderWhoami,
  renderExperience,
  renderResearch,
  renderSkills,
  renderEducation,
  renderContact,
  renderCredits,
} from './content';
import type { CommandHandler } from './types';
import { out } from './types';

const contentCommands: Record<string, CommandHandler> = {
  whoami: () => out(renderWhoami()),
  experience: () => out(renderExperience()),
  research: () => out(renderResearch()),
  skills: () => out(renderSkills()),
  education: () => out(renderEducation()),
  contact: () => out(renderContact()),
  credits: () => out(renderCredits()),
};

export const COMMAND_REGISTRY: Record<string, CommandHandler> = {
  ...systemCommands,
  ...fsCommands,
  ...easterEggCommands,
  ...contentCommands,
};

export const COMMAND_NAMES = Object.keys(COMMAND_REGISTRY);

export const unknownCommand: CommandHandler = (env) =>
  out([plain(`command not found: ${env.raw}. Type 'help'.`)]);
