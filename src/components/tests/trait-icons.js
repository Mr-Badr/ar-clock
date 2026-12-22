// Trait → Phosphor icon (server/SSR entry). Keep in sync with trait-icons.client.js.
import { Anchor, HandHeart, Lightbulb, ListChecks, UsersThree } from '@phosphor-icons/react/ssr';

export const TRAIT_ICONS_SSR = Object.freeze({
  extraversion: UsersThree,
  agreeableness: HandHeart,
  conscientiousness: ListChecks,
  emotionalStability: Anchor,
  intellect: Lightbulb,
});
