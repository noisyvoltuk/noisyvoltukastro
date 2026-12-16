export const SITE = {
  title: 'NoisyVolt',
  author: 'Andy Morris',
  description: 'Building Pisces, an open source Raspberry Pi and CSound synth, as a way to learn synthesis, CSound and some electronics. By Andy Morris (noisyvoltuk).',
  github: 'https://github.com/noisyvoltuk',
};

export const SECTIONS = [
  { href: '/projects/pisces/', label: 'Pisces' },
  { href: '/notes/', label: 'Notes' },
  { href: '/music/', label: 'Sounds' },
  { href: '/links/', label: 'Links' },
  { href: '/now/', label: 'Now' },
];

// The three things the site is for learning. Each is a tag: tag a post, note or link
// with one of these and it shows under that topic on the home page and its tag page.
export const TOPICS = [
  { tag: 'synth', label: 'Synthesis', blurb: 'Oscillators, filters, envelopes and how they shape a sound.' },
  { tag: 'csound', label: 'CSound', blurb: 'The language Pisces makes its sound with.' },
  { tag: 'hardware', label: 'Electronics', blurb: 'The Pi, the panel, displays, encoders and wiring.' },
];
