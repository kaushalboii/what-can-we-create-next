/**
 * Public Application Configuration
 * Copyright (c) 2026 M Kaushal Maran & Contributors — MIT License
 */

export const CONFIG = Object.freeze({
  brandName: 'What Next',
  repoOwner: 'kaushalboii',
  repoName: 'what-can-we-create-next',
  siteUrl: 'https://kaushalboii.github.io/what-can-we-create-next/',
  githubUrl: 'https://github.com/kaushalboii/what-can-we-create-next',
  linkedinUrl: 'https://www.linkedin.com/',
  pointCount: 44000,
  issueLabels: ['community-idea', 'blueprint'],
  optionalWebhookUrl: '',
  limits: {
    maxInputLength: 500,
    maxTitleLength: 100,
    maxHandleLength: 80,
    submitCooldownMs: 8000
  },
  storageKey: 'whatnext_fieldbook_draft_v2'
});
