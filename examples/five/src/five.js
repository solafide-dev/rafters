// The five short phrases the church is known by, and where each is seen in its life. The whole website is built on them.
// `ribbon` is the short word on the ribbon; its colour is --r-<id> in site.css. `sermon`, in facts.js, is a folder in sermon-pages/sermon/.
// `things` are the ids, in facts.js, of what /life/ shows below this ribbon.
import { beliefs, life, outreach, said, school, worship } from './facts.js';
import { clock } from '../kit/church.mjs';
const more = {
  scripture: { things: ['children', 'groups'], verse: 'All Scripture is God-breathed and is useful for instruction, for conviction, for correction, and for training in righteousness.', ref: '2 Timothy 3:16',
    ribbon: 'Scripture', photo: 'worship-open-bibles.webp', at: '72%', alt: 'Three people in a pew following the reading in their Bibles', seen: 'So we read it, together', links: [
    ['Sunday school', `Sundays, ${clock(school.time)}`, '/sundays/'], ['Small groups', said(life.find((l) => l.id === 'groups')), '/life/#groups']] },
  grace: { things: ['meal', 'pantry'], verse: 'For it is by grace you have been saved through faith, and this not from yourselves; it is the gift of God.', ref: 'Ephesians 2:8',
    ribbon: 'Grace', photo: 'food-pantry.webp', at: '66%', alt: 'A man handing a bag of groceries to a woman across a table', seen: 'So we give, as we have been given', links: [
    ['Food pantry', said(outreach[0]), '/life/#pantry'], ['Fellowship meal', said(life.find((l) => l.id === 'meal')), '/life/#meal']] },
  faith: { things: ['prayer', 'youth'], verse: 'For we maintain that a man is justified by faith apart from works of the law.', ref: 'Romans 3:28',
    ribbon: 'Faith', photo: 'worship-prayer.webp', at: '8%', alt: 'People in the pews with their heads bowed in prayer', seen: 'So we pray', links: [
    ['Prayer meeting', said(life.find((l) => l.id === 'prayer')), '/life/#prayer'], ['Youth', said(life.find((l) => l.id === 'youth')), '/life/#youth']] },
  christ: { things: ['missions'], verse: 'Salvation exists in no one else, for there is no other name under heaven given to men by which we must be saved.', ref: 'Acts 4:12',
    ribbon: 'Christ', photo: 'worship-preaching-near.webp', at: '63%', alt: 'The pastor preaching from the pulpit', seen: 'So we preach him, here and abroad', links: [
    ['Sermons', 'Listen, watch or read', '/sermons/'], ['Missionaries', said(outreach[1]), '/life/#missions']] },
  glory: { things: ['music'], verse: 'For from Him and through Him and to Him are all things. To Him be the glory forever! Amen.', ref: 'Romans 11:36',
    ribbon: 'Glory', photo: 'worship-singing.webp', at: '43%', alt: 'The congregation standing to sing from hymn books', seen: 'So we worship', links: [
    ['Worship', `Sundays, ${clock(worship.time)}`, '/sundays/'], ['Choir', said(life.find((l) => l.id === 'music')), '/life/#music']] },
};
export const five = beliefs.map((b) => ({ ...b, ...more[b.id] }));
