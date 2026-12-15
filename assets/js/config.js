/**
 * Public Application Configuration
 * Copyright (c) 2026 Kaushal & Contributors — MIT License
 *
 * SECURITY NOTE: Never place private API keys, OAuth secrets, or tokens in this file.
 * Client-side assets on GitHub Pages are publicly readable.
 */

export const CONFIG = Object.freeze({
  brandName: 'Build Next',
  repoOwner: 'kaushalboii',
  repoName: 'what-can-we-create-next',
  siteUrl: 'https://kaushalboii.github.io/what-can-we-create-next/',
  issueLabels: ['community-idea', 'blueprint'],
  /**
   * Optional public form/webhook endpoint (e.g., Formspree or Web3Forms public URL).
   * Must start with "https://". Leave empty to use GitHub Issues + local export only.
   */
  optionalWebhookUrl: '',
  limits: {
    maxInputLength: 500,
    maxTitleLength: 100,
    maxHandleLength: 80,
    submitCooldownMs: 8000
  },
  storageKey: 'buildnext_studio_draft_v1'
});
