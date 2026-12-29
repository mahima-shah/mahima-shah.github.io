// Size is [columns, rows]. Illustration refers to a pair of groups in sketches.svg.
const memories = [
  {
    id: 'travel', title: 'Travel', illustration: 'travel', accent: '#27759e', wash: '#009cff',
    size: [2, 2], order: 10, visible: true,
    intro: 'Places, adventures and experiences across six continents.', photos: []
  },
  {
    id: 'dance', title: 'Dance', illustration: 'dance', accent: 'var(--accent)', wash: '#ff1769',
    size: [1, 2], order: 20, visible: true,
    intro: 'Michigan Masala, rehearsals and performances.', photos: []
  },
  {
    id: 'people', title: 'People', illustration: 'people', shape: 'wide', accent: '#976127', wash: '#ffab00',
    size: [2, 1], order: 30, visible: true,
    intro: 'Friends, family and shared memories.', photos: []
  },
  {
    id: 'michigan', title: 'Michigan', illustration: 'michigan', shape: 'tall', accent: '#3b659d', wash: '#385bff',
    size: [2, 2], order: 40, visible: true,
    intro: 'College life and memories from campus in Ann Arbor.', photos: []
  },
  {
    id: 'music', title: 'Music', illustration: 'music', shape: 'tall', accent: '#aa5831', wash: '#ff7315',
    size: [1, 1], order: 50, visible: true,
    intro: 'Violin, Bollywood music and concerts.', photos: []
  },
  {
    id: 'community', title: 'Community & Volunteering', illustration: 'community', shape: 'wide', accent: 'var(--accent)', wash: '#ff304e',
    size: [1, 1], order: 60, visible: true,
    intro: 'Social work, volunteering and community experiences.', photos: []
  },
  {
    id: 'making', title: 'Making Things', illustration: 'making', shape: 'wide', accent: '#ab435f', wash: '#ed24bd',
    size: [2, 1], order: 70, visible: true,
    story: [
      "My dadi (grandmother) had a real flair for crochet and would show me little bits here and there. I'd always wanted to pick it up properly, and after she passed away, I found myself really missing those moments with her.",
      "After my 10th grade boards, I asked for a beginner crochet set with yarn and hooks. It only took me another three years to finally make a panda!",
      "Handcrafts have always come quite naturally to me. Armed with some yarn, a hook and a YouTube tutorial, I gave crochet a proper go. My panda was a little rough around the edges, but everything I've made since has turned out surprisingly cute.",
      "I've particularly fallen in love with amigurumi, the art of crocheting little stuffed animals. I'm currently working on a handbag and would love to crochet more regularly. For now, my yarn collection is growing considerably faster than my collection of finished projects."
    ],
    layout: 'collage',
    photos: [
      { file: 'panda.webp', alt: 'A round black and white crocheted panda held in one hand', caption: 'Panda' },
      { type: 'video', file: 'whale.mp4', poster: 'poster.webp', alt: 'Turning the crocheted whale to show its fins and tail', caption: 'Whale' },
      { file: 'tiger.webp', alt: 'An orange crocheted tiger with black stripes and white paws', caption: 'Tiger' }
    ]
  },
  {
    id: 'mumbai', title: 'Mumbai', illustration: 'mumbai', shape: 'wide', accent: '#137e75', wash: '#00c5b3',
    size: [3, 2], order: 80, visible: true,
    intro: 'My hometown, childhood, culture and memories of home.', photos: []
  },
  {
    id: 'food', title: 'Food', illustration: 'food', accent: '#aa4424', wash: '#ff5019',
    size: [1, 2], order: 90, visible: true,
    intro: 'Restaurants, favorite meals and food discoveries.', photos: []
  },
  {
    id: 'entertainment', title: 'Entertainment', illustration: 'entertainment', accent: '#795399', wash: '#a438ff',
    size: [1, 1], order: 100, visible: true,
    intro: 'Movies, television shows and podcasts.', photos: []
  },
  {
    id: 'documenting', title: 'Documenting Life', illustration: 'documenting', accent: '#356f58', wash: '#00bd69',
    size: [2, 1], order: 110, visible: true,
    intro: 'Photography, YouTube and travel scrapbooks.', photos: []
  },
  {
    id: 'puzzles', title: 'Puzzles & Games', illustration: 'puzzles', accent: '#63529b', wash: '#704aff',
    size: [1, 1], order: 120, visible: true,
    intro: 'Escape rooms, puzzles and game nights.', photos: []
  }
];
