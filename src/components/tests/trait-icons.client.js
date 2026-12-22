'use client';

// Trait → Phosphor icon (client build). Server components use trait-icons.js (SSR entry).
import { Anchor, HandHeart, Lightbulb, ListChecks, UsersThree } from '@phosphor-icons/react';

export const TRAIT_ICONS = Object.freeze({
  extraversion: UsersThree,
  agreeableness: HandHeart,
  conscientiousness: ListChecks,
  emotionalStability: Anchor,
  intellect: Lightbulb,
});
