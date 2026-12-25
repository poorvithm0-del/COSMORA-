import type { GalleryDiscovery, MissionQuiz } from '../types/cosmora';

export const IMG_VOYAGER = '/src/assets/images/voyager_interstellar_1798165811015.jpg';
export const IMG_JWST = '/src/assets/images/jwst_observatory_1798165810057.jpg';
export const IMG_MARS = '/src/assets/images/mars_perseverance_1798165811672.jpg';
export const IMG_ARTEMIS = '/src/assets/images/artemis_moon_orbit_1798165811336.jpg';
export const IMG_SATURN = '/src/assets/images/saturn_cassini_rings_1798165812775.jpg';
export const IMG_NEBULA = '/src/assets/images/deep_space_nebula_bg_1798165814802.jpg';

export const GALLERY_DISCOVERIES: GalleryDiscovery[] = [
  {
    id: 'voyager-pale-blue-dot',
    title: 'Voyager Interstellar Drift',
    missionId: 'voyager-1',
    missionName: 'Voyager 1',
    year: '1977–Present',
    image: IMG_VOYAGER,
    accentColor: '#22d3ee',
    category: 'Interstellar Physics',
    description: 'Now beyond the heliopause, Voyager 1 measures cosmic rays and interstellar plasma while carrying Earth’s Golden Record across the galaxy.',
    scienceTakeaway: 'Signal travels nearly 23+ hours one-way at the speed of light to reach NASA Deep Space Network dishes.',
  },
  {
    id: 'jwst-deep-field',
    title: 'Infrared Deep-Space Optics',
    missionId: 'jwst',
    missionName: 'James Webb Space Telescope',
    year: '2022–Present',
    image: IMG_JWST,
    accentColor: '#f59e0b',
    category: 'Cosmology',
    description: 'Eighteen gold-plated beryllium mirror segments kept below 50 K behind a five-layer Kapton sunshield capture light stretched by cosmic expansion.',
    scienceTakeaway: 'JWST observes galaxies formed within 300 million years after the Big Bang.',
  },
  {
    id: 'mars-jezero-delta',
    title: 'Jezero Crater Ancient Delta',
    missionId: 'perseverance',
    missionName: 'Perseverance Rover',
    year: '2021–Present',
    image: IMG_MARS,
    accentColor: '#d97757',
    category: 'Astrobiology',
    description: 'Layered sedimentary rocks at the mouth of an extinct river channel preserve clay minerals and carbonates that could harbor signs of ancient microbial life.',
    scienceTakeaway: 'Core samples sealed in titanium tubes await a future Mars Sample Return mission.',
  },
  {
    id: 'artemis-earthrise',
    title: 'Orion Lunar Orbit Earthrise',
    missionId: 'artemis-1',
    missionName: 'Artemis Program',
    year: '2022',
    image: IMG_ARTEMIS,
    accentColor: '#60a5fa',
    category: 'Human Exploration',
    description: 'Traveling beyond the far side of the Moon into a distant retrograde orbit, Orion demonstrated deep-space crew capsule readiness and heat shield reentry.',
    scienceTakeaway: 'Reached 432,210 km from Earth — farther than any previous spacecraft built for humans.',
  },
  {
    id: 'saturn-polar-rings',
    title: 'Saturn Ring Architecture & Hexagon',
    missionId: 'cassini',
    missionName: 'Cassini-Huygens',
    year: '2004–2017',
    image: IMG_SATURN,
    accentColor: '#eab308',
    category: 'Planetary Science',
    description: 'Thirteen years in Saturn orbit uncovered intricate shepherd-moon resonances, crisp Cassini Division boundaries, and a persistent hexagonal jet stream.',
    scienceTakeaway: 'Saturn’s main rings are 99% pure water ice particles ranging from microns to boulders.',
  },
  {
    id: 'carina-cosmic-cliffs',
    title: 'Stellar Nursery Emission Ridge',
    missionId: 'jwst',
    missionName: 'James Webb Space Telescope',
    year: '2022–Present',
    image: IMG_NEBULA,
    accentColor: '#8b5cf6',
    category: 'Star Formation',
    description: 'Ultraviolet radiation from newborn massive stars carves towering dust walls across ionized hydrogen nebulae thousands of light-years from Earth.',
    scienceTakeaway: 'Infrared wavelengths pierce opaque dust columns to reveal proto-stellar jets.',
  },
];

export const MISSION_QUIZZES: MissionQuiz[] = [
  {
    id: 'quiz-voyager',
    missionId: 'voyager-1',
    title: 'Voyager Interstellar Challenge',
    badgeName: 'Interstellar Navigator',
    description: 'Test your knowledge of humanity’s farthest spacecraft, its planetary flybys, and the Golden Record.',
    questions: [
      {
        id: 'v1',
        question: 'In which year did Voyager 1 cross the heliopause and enter interstellar space?',
        options: ['2004', '2012', '2018', '1999'],
        correctIndex: 1,
        explanation: 'Voyager 1 crossed the heliopause in August 2012, confirmed by plasma wave density spikes.',
      },
      {
        id: 'v2',
        question: 'What powers Voyager 1’s scientific instruments this far from the Sun?',
        options: ['Foldable solar panels', 'Hydrogen fuel cells', 'Radioisotope Thermoelectric Generators (RTGs)', 'Ion capacitor banks'],
        correctIndex: 2,
        explanation: 'Sunlight at >160 AU is far too faint for solar arrays, so three Plutonium-238 RTGs provide electrical power.',
      },
      {
        id: 'v3',
        question: 'Which celestial body’s close flyby led Voyager 1 to bend northward out of the ecliptic plane?',
        options: ['Uranus', 'Jupiter', 'Saturn (specifically Titan)', 'Neptune'],
        correctIndex: 2,
        explanation: 'In November 1980, Voyager 1 performed a close flyby of Saturn’s moon Titan, deflecting its trajectory above the solar plane.',
      },
      {
        id: 'v4',
        question: 'Roughly how long does a one-way radio signal from Voyager 1 take to reach Earth today?',
        options: ['42 minutes', '4.5 hours', '23+ hours', '3.2 days'],
        correctIndex: 2,
        explanation: 'At over 165 AU (~24.8 billion km), radio waves traveling at c take nearly a full day one-way.',
      },
    ],
  },
  {
    id: 'quiz-jwst',
    missionId: 'jwst',
    title: 'Webb Deep-Space Optics Quiz',
    badgeName: 'Infrared Astronomer',
    description: 'Explore why JWST sits at Lagrange Point L2 and why its primary mirror is coated in gold.',
    questions: [
      {
        id: 'j1',
        question: 'Where is the James Webb Space Telescope stationed?',
        options: ['Low Earth Orbit (~540 km)', 'Sun–Earth Lagrange Point L2', 'Lunar polar orbit', 'Geostationary orbit'],
        correctIndex: 1,
        explanation: 'L2 lies 1.5 million km beyond Earth opposite the Sun, allowing the sunshield to block Sun, Earth, and Moon heat together.',
      },
      {
        id: 'j2',
        question: 'Why are JWST’s 18 hexagonal mirror segments coated in microscopic gold?',
        options: ['Prevents micrometeoroid damage', 'Reflects infrared light with ~98% efficiency', 'Generates solar electricity', 'Reduces launch mass'],
        correctIndex: 1,
        explanation: 'A 100-nanometer layer of gold optimizes reflectivity in the mid- and near-infrared bands.',
      },
      {
        id: 'j3',
        question: 'What primary wavelength region does JWST observe?',
        options: ['Gamma rays', 'Ultraviolet', 'Infrared', 'Long-wave AM radio'],
        correctIndex: 2,
        explanation: 'Cosmic expansion redshifts light from the earliest galaxies into infrared wavelengths.',
      },
    ],
  },
  {
    id: 'quiz-lunar-isro',
    missionId: 'chandrayaan-3',
    title: 'Moon & ISRO Missions Quiz',
    badgeName: 'Lunar Pathbreaker',
    description: 'Verify key milestones across Apollo, Artemis, Chandrayaan-3, and Aditya-L1.',
    questions: [
      {
        id: 'm1',
        question: 'Which historic region of the Moon did Chandrayaan-3’s Vikram lander touch down near in August 2023?',
        options: ['Sea of Tranquility', 'Lunar south polar region', 'Tycho Central Peak', 'Ocean of Storms'],
        correctIndex: 1,
        explanation: 'Chandrayaan-3 became the first mission to soft-land near the lunar south pole at Shiv Shakti Point.',
      },
      {
        id: 'm2',
        question: 'Which Lagrange point does ISRO’s solar observatory Aditya-L1 orbit?',
        options: ['Sun–Earth L1', 'Sun–Earth L2', 'Earth–Moon L4', 'Sun–Earth L5'],
        correctIndex: 0,
        explanation: 'L1 sits between the Sun and Earth (~1.5 million km away), offering an uninterrupted view of the Sun.',
      },
      {
        id: 'm3',
        question: 'Which crater on Mars is NASA’s Perseverance rover exploring?',
        options: ['Gale Crater', 'Jezero Crater', 'Hellas Planitia', 'Valles Marineris'],
        correctIndex: 1,
        explanation: 'Jezero Crater contains an ancient river delta ideal for searching for biosignatures.',
      },
    ],
  },
];
