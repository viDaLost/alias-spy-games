import fs from 'node:fs';
import { isBundled } from './web-sources.mjs';
import { coreWorkerHasLayer } from './core-worker-chain.mjs';
const require = (condition, message) => { if (!condition) throw new Error(message); };

const read = (path) => fs.readFileSync(path, 'utf8');
const requireText = (text, needle, label) => {
  if (!text.includes(needle)) throw new Error(`Referral survey check failed: ${label}`);
};
const forbidText = (text, needle, label) => {
  if (text.includes(needle)) throw new Error(`Referral survey check failed: ${label}`);
};

const worker = read('cloudflare/app-core-worker/src/index-v6.js');
const survey = read('web/js/referral-survey.js');

requireText(worker, 'CREATE TABLE IF NOT EXISTS acquisition_sources', 'survey answers are not persisted in SQL');
requireText(worker, "'referralStatus'", 'referral status action is missing');
requireText(worker, "'referralSubmit'", 'referral submit action is missing');
requireText(worker, 'notifyReferralAdmin', 'survey answers are not delivered to the admin bot');
require(coreWorkerHasLayer('index-v6.js'), 'referral survey layer is not active');

requireText(survey, 'Откуда вы узнали о «Библейских играх»?', 'survey question is missing');
requireText(survey, '<textarea', 'survey must use free-text input');
requireText(survey, "api('referralStatus')", 'survey does not check whether the user already answered');
requireText(survey, "api('referralSubmit'", 'survey does not submit an answer');
requireText(survey, 'Позже', 'survey has no non-blocking defer action');
forbidText(survey, '<select', 'survey must not replace free-text input with preset choices');
require(isBundled('web/js/referral-survey.js'), 'survey script is not mounted');

console.log('Referral survey checks passed.');
