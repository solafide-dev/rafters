// The harvest, in six pieces. Every page takes its picture from here, by name.
//
// `src` is a file in src/photos/, 2400 pixels wide or more. `at` is the part that stays when a screen cuts it. `alt` says what is in it.
// THREE WAYS: keep the painting; put a photograph of your own in a piece's place (a field, an orchard, a garden, a shared table);
// or leave `src` empty (''), and the website draws the harvest there. `draw` is the view: a field of wheat, the wheat from near, or
// sheaves. `sky` is morning, noon or evening.
export const scenes = {
  whole: { src: 'whole.jpg', at: '27% 50%', draw: 'field', sky: 'morning', alt: 'A painting of a wheat field at harvest, with reapers at work and others resting under a tree' },
  field: { src: 'field.jpg', at: '50% 78%', draw: 'field', sky: 'morning', alt: 'Men cutting wheat, with a pond and a loaded cart beyond the field' },
  gap: { src: 'gap.jpg', at: '42% 62%', draw: 'field', sky: 'noon', alt: 'Two men cutting wheat, and another carrying a jug along the path between' },
  meal: { src: 'meal.jpg', at: '46% 62%', draw: 'near', sky: 'evening', alt: 'Harvesters sitting under a tree, eating bread and porridge' },
  sheaves: { src: 'sheaves.jpg', at: '72% 55%', draw: 'sheaves', sky: 'noon', alt: 'Women gathering and binding the cut wheat into sheaves' },
  church: { src: 'church.jpg', at: '50% 60%', draw: 'sheaves', sky: 'evening', alt: 'A church among trees, beyond the field' },
};
// Whose picture it is, for the foot of every page. Empty it when none of the painting is left.
export const painting = { title: 'The Harvesters', by: 'Pieter Bruegel the Elder, 1565', where: 'Metropolitan Museum of Art', href: 'https://www.metmuseum.org/art/collection/search/435809' };
