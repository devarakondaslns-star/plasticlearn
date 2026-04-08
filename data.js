const plastilearnData = {
  categories: [
    { id: 'intro', label: 'Intro', icon: 'home' },
    { id: 'plastic', label: 'Plastic', icon: 'recycle' },
    { id: 'build', label: 'Build', icon: 'hammer' },
    { id: 'collect', label: 'Collect', icon: 'truck' },
    { id: 'create', label: 'Create', icon: 'pen-tool' },
    { id: 'business', label: 'Business', icon: 'briefcase' },
    { id: 'spaces', label: 'Spaces', icon: 'map-pin' },
    { id: 'research', label: 'Research', icon: 'microscope' },
    { id: 'universe', label: 'Universe', icon: 'globe' }
  ],
  links: [
    { id: 'download', label: 'Download', icon: 'download' },
    { id: 'questions', label: 'Questions', icon: 'help-circle' }
  ],
  modules: [
    {
      id: 'plastic-basics',
      title: 'The Basics of Plastic',
      description: "Let's start from the beginning. Learn what plastic is, where it comes from, and its environmental impact.",
      type: 'rich-lesson',
      url: 'https://youtu.be/fsqLJNyrVss?si=xZ17vcGGVHwccYqd',
      category: 'plastic',
      thumbnail: 'https://img.youtube.com/vi/fsqLJNyrVss/maxresdefault.jpg'
    },
    {
      id: 'plastic-safety',
      title: 'Safety and Fumes',
      description: "It's important to take this seriously. Learn the dangers of fumes, safe vs unsafe plastics, and how to protect yourself.",
      type: 'rich-lesson',
      url: 'https://www.youtube.com/watch?v=bsj6qHHLynk&feature=youtu.be',
      category: 'plastic',
      thumbnail: 'https://img.youtube.com/vi/bsj6qHHLynk/hqdefault.jpg'
    },
    {
      id: 'm3',
      title: 'The Recycling Process Explained',
      description: 'A deep dive into how plastic recycling works from collection to new product.',
      type: 'video',
      url: 'https://www.youtube.com/watch?v=7QGq2z9uQwY',
      category: 'intro',
      thumbnail: 'https://img.youtube.com/vi/7QGq2z9uQwY/maxresdefault.jpg'
    },
    {
      id: 'm4',
      title: 'Scaling Up Recycling',
      description: 'How communities are increasing their recycling capacities.',
      type: 'video',
      url: 'https://www.youtube.com/watch?v=Gj8IA6xOpSk',
      category: 'intro',
      thumbnail: 'https://img.youtube.com/vi/Gj8IA6xOpSk/hqdefault.jpg'
    },
    {
      id: 'm5',
      title: 'Building Your DIY Shredder Machine',
      description: 'Step-by-step assembly of the open-source plastic shredder machine.',
      type: 'video',
      url: 'https://www.youtube.com/watch?v=0Vn9Qx9Z4vY',
      category: 'build',
      thumbnail: 'https://img.youtube.com/vi/0Vn9Qx9Z4vY/hqdefault.jpg'
    },
    {
      id: 'm6',
      title: 'DIY Extrusion & Injection Machines',
      description: 'Creating new objects with heated plastic and molds.',
      type: 'video',
      url: 'https://www.youtube.com/watch?v=8J9cH1Z2h4Q',
      category: 'build',
      thumbnail: 'https://img.youtube.com/vi/8J9cH1Z2h4Q/hqdefault.jpg'
    },
    {
      id: 'm7',
      title: 'Starting a Plastic Recycling Business',
      description: 'How to monetize your recycling setup and build a sustainable local business.',
      type: 'video',
      url: 'https://www.youtube.com/watch?v=F9dZ8J3ZkGk',
      category: 'business',
      thumbnail: 'https://img.youtube.com/vi/F9dZ8J3ZkGk/maxresdefault.jpg'
    },
    {
      id: 'r1',
      title: 'UNEP: Visual Feature on Plastic Pollution',
      description: 'Interactive global data and action plans regarding plastic waste.',
      type: 'article',
      url: 'https://www.unep.org/plastic-pollution',
      category: 'research',
      thumbnail: 'https://images.unsplash.com/photo-1618477461853-cf6ed80fabe5?auto=format&fit=crop&w=600&q=80'
    },
    {
      id: 'r2',
      title: 'National Geographic: Plastic Pollution Guide',
      description: 'A comprehensive guide on how plastic affects ocean life and the environment.',
      type: 'article',
      url: 'https://www.nationalgeographic.com/environment/article/plastic-pollution',
      category: 'research',
      thumbnail: 'https://images.unsplash.com/photo-1583337130417-3346a1be7dee?auto=format&fit=crop&w=600&q=80'
    },
    {
      id: 'r3',
      title: 'Our World in Data: Plastic Pollution',
      description: 'Statistical research and graphs showing the trajectory of global plastic usage.',
      type: 'article',
      url: 'https://ourworldindata.org/plastic-pollution',
      category: 'research',
      thumbnail: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=600&q=80'
    },
    {
      id: 'r4',
      title: 'Ellen MacArthur Foundation: Circular Economy',
      description: 'Research on redesigning the future of plastics.',
      type: 'article',
      url: 'https://ellenmacarthurfoundation.org/topics/plastics',
      category: 'research',
      thumbnail: 'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?auto=format&fit=crop&w=600&q=80'
    }
  ]
};
