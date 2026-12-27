// What is true of this church, said once. Every page, the search listing, the link
// previews and the calendar of services read it from here.
// Words in [[double brackets]] are not filled in yet. `npm run look` lists every one still showing.

export default {
  name: '[[Name of the church]]',
  // One plain sentence. Shown by search engines and under a shared link.
  description: '[[One sentence: who the church is and where]]',
  // The address the website will have. Links in previews are made from it.
  url: 'https://example.org',
  timezone: 'America/Chicago',

  phone: '',
  email: '',

  // Where the church meets as a rule.
  place: {
    name: '',                 // the building's name, if it is not the church's
    street: '[[Street]]',
    city: '[[Town]]',
    region: '',
    postcode: '',
    country: 'US',
    map: '',                  // a link to a map; left empty, one is made from the address. false: no link,
                              // because the address is a sample, or not for everybody
    note: '',                 // "Park behind the school", "The door is on Mill Lane"
  },

  // Meeting somewhere else for a time? Give dates and it shows only while it is true,
  // with no rebuild. `until` is the last day there. Leave as null when there is none.
  // { from: '2026-06-01', until: '2026-08-30', name: 'The Grange', street: '4 Hill Road',
  //   city: 'Springfield', region: 'IL', postcode: '', map: '', note: 'Our roof is being mended.' }
  temporaryPlace: null,

  // A meeting every week has a `day` and a `time`, 24-hour ('18:30'); pages show it as people say it.
  // One without an exact time, or not every week, says when in words instead, with a time if there is one:
  //   { name: 'Small groups', when: 'Wednesday evenings', note: 'In homes' }
  //   { name: 'Prayer', when: 'The first Friday of the month', time: '19:00' }
  services: [
    { name: '[[Sunday worship]]', day: 'Sunday', time: '10:00', ends: '', note: '' },
  ],

  // { label: 'YouTube', href: 'https://…' }
  elsewhere: [],
  give: '',                   // the address of the page where people give, if there is one

  // The menu, in order. A link to /sermons/ goes by itself while there are no sermons.
  // An item may hold more: { label: 'About', items: [{ label, href }, …] }
  menu: [
    { label: 'Visit', href: '/visit/' },
    { label: 'About', href: '/about/' },
    { label: 'What we believe', href: '/beliefs/' },
    { label: 'Sermons', href: '/sermons/' },
    { label: 'Contact', href: '/contact/' },
  ],

  // Whether to tell search engines, in data they read, that a church meets at this address at these times.
  // false for a website that is only a sample, or while the address is not certain.
  tellSearchEngines: true,

  // Files in src/. The icon should be a square SVG or a PNG of at least 512 pixels.
  icon: 'src/icon.svg',
  // The picture under a shared link: any photo in src/, cropped to 1200 x 630. Empty: the icon.
  sharePicture: '',

  // The folder ChurchKit's finished sermon pages are in. With none there, the website has no sermons.
  sermonPages: 'sermon-pages',
};
