import fs from 'node:fs';
// Shared site data: navigation, footer, contact details.
// Pages live in src/pages/<route>/index.html. Only edit this file for site-wide changes.

export const SITE = {
  name: 'GyanPro',
  legalName: 'GyanPro Educational Innovation Pvt Ltd',
  url: 'https://gyanpro.com',
  email: 'info@gyanpro.com',
  phones: [
    ['+919740624497', '+91 97406 24497'],
    ['+919900616417', '+91 99006 16417'],
    ['+918197089425', '+91 81970 89425'],
  ],
  whatsapp: '919740624497',
  address: ['440, 38th Cross, 5th Block,', 'Jayanagar, Bengaluru 560041'],
  social: [
    ['Instagram', 'https://www.instagram.com/gyanpro_edu/'],
    ['Facebook', 'https://www.facebook.com/gyanpro'],
    ['LinkedIn', 'https://www.linkedin.com/company/gyanpro/'],
  ],
};

// [label, columns[[heading, links[[label, href, blurb?]]]]] or [label, href]
export const NAV = [
  ['Labs', [
    ['Planning', [
      ['Labs & infrastructure', '/labs/'],
      ['School lab packages', '/labs/packages/'],
      ['Laboratory furniture', '/labs/furniture/'],
      ['School transformation', '/school-transformation/'],
      ['Smart classrooms', '/smart-classrooms/'],
    ]],
    ['Science & maths', [
      ['Science & Mathematics Labs', '/labs/science-mathematics/'],
      ['Composite Science Lab', '/labs/composite-science/'],
      ['Physics Lab', '/labs/physics/'],
      ['Chemistry Lab', '/labs/chemistry/'],
      ['Biology Lab', '/labs/biology/'],
      ['Mathematics Lab', '/labs/mathematics/'],
      ['NCERT-aligned kits & labs', '/labs/ncert-science-maths/'],
      ['Karnataka State Syllabus labs', '/labs/karnataka-science-maths/'],
    ]],
    ['Design & technology', [
      ['STEM Lab', '/labs/stem/'],
      ['Robotics, coding & AI', '/labs/robotics-coding-ai/'],
      ['AI Lab', '/labs/ai/'],
      ['Tinkering Labs & makerspaces', '/labs/tinkering/'],
      ['Atal Tinkering Lab', '/labs/atal-tinkering-lab/'],
    ]],
  ]],
  ['Skill education', [
    ['For schools', [
      ['Skill Lab', '/labs/skill-lab/'],
      ['Composite Skill Lab', '/labs/composite-skill-lab/'],
      ['Composite Skill Lab setup', '/labs/composite-skill-lab/setup/'],
      ['Room planning & conversion', '/labs/composite-skill-lab/room-planning/'],
    ]],
    ['Equipment', [
      ['Inside a Composite Skill Lab', '/labs/composite-skill-lab/equipment/'],
      ['Skill Lab equipment by sector', '/labs/composite-skill-lab/sectors/'],
      ['Skill Lab programme planning', '/labs/skill-lab/programme/'],
    ]],
    ['Kaushal Bodh', [
      ['Kaushal Bodh', '/kaushal-bodh/'],
      ['Kaushal Bodh by class', '/kaushal-bodh/projects/'],
      ['Kaushal Bodh implementation', '/kaushal-bodh/implementation/'],
    ]],
  ]],
  ['Learning', [
    ['In class', [
      ['Schools', '/schools-trusts/'],
      ['Proscientia', '/proscientia/'],
      ['Curriculum & learning content', '/teaching-aids/'],
      ['Working science models', '/teaching-aids/working-models/'],
      ['Teacher training & capacity building', '/teacher-training/'],
    ]],
    ['Beyond the textbook', [
      ['Student STEM programmes', '/student-programmes/'],
      ['Science shows & demonstrations', '/science-shows/'],
    ]],
    ['School partnerships', [
      ['Government school programmes', '/government-schools/'],
      ['Custom manufacturing', '/resellers-custom-manufacturing/'],
      ['Resources', '/resources/'],
    ]],
  ]],
  ['STEM spaces', [
    ['Exhibits', [
      ['STEM spaces', '/stem-spaces/'],
      ['Science Parks', '/science-parks/'],
      ['Science Park exhibit guide', '/science-parks/exhibits/'],
      ['Science galleries & museums', '/science-galleries-museums/'],
    ]],
    ['Astronomy', [
      ['Planetariums', '/planetariums/'],
      ['Observatories', '/observatories/'],
      ['Astronomy programmes', '/stem-spaces/astronomy-programmes/'],
    ]],
  ]],
  ['CSR', [
    ['Partnerships', [
      ['CSR & institutional partnerships', '/corporate-institutional-partnerships/'],
      ['CSR project design', '/csr/project-design/'],
      ['Government school programmes', '/government-schools/'],
      ['Employee engagement', '/csr/employee-engagement/'],
    ]],
    ['Evidence', [
      ['CSR assessment services', '/csr/assessment/'],
      ['Projects & case studies', '/projects-case-studies/'],
      ['Gujarat school labs', '/projects-case-studies/gujarat-charusat-stem-labs/'],
      ['Impact & Reach', '/impact-reach/'],
    ]],
  ]],
  ['Parents', '/parents/'],
  ['About', [
    ['GyanPro', [
      ['About GyanPro', '/about/'],
      ['Our Presence', '/our-presence/'],
      ['Careers', '/careers/'],
    ]],
    ['Our work', [
      ['Blog & news', '/blog/'],
      ['Knowledge centre', '/knowledge-centre/'],
      ['Projects & case studies', '/projects-case-studies/'],
      ['Impact & Reach', '/impact-reach/'],
      ['Resources', '/resources/'],
    ]],
  ]],
];

export const FOOTER = [
  ['For schools', [
    ['Schools', '/schools-trusts/'],
    ['Labs & infrastructure', '/labs/'],
    ['Composite Skill Lab', '/labs/composite-skill-lab/'],
    ['Kaushal Bodh', '/kaushal-bodh/'],
    ['Proscientia', '/proscientia/'],
    ['Teacher training', '/teacher-training/'],
    ['Science shows', '/science-shows/'],
  ]],
  ['Explore', [
    ['STEM spaces', '/stem-spaces/'],
    ['Science Parks', '/science-parks/'],
    ['Parents', '/parents/'],
    ['Amateur Scientist kit', '/parents/amateur-scientist/'],
    ['CSR & partnerships', '/corporate-institutional-partnerships/'],
    ['Projects & case studies', '/projects-case-studies/'],
  ]],
  ['GyanPro', [
    ['About GyanPro', '/about/'],
    ['Blog & news', '/blog/'],
    ['Knowledge centre', '/knowledge-centre/'],
    ['Our Presence', '/our-presence/'],
    ['Impact & Reach', '/impact-reach/'],
    ['Careers', '/careers/'],
    ['Custom manufacturing', '/resellers-custom-manufacturing/'],
    ['Contact', '/contact/'],
  ]],
];

// Old or removed routes -> new route (written to _redirects for Netlify)
export const REDIRECTS = [
  ['/early-childhood-stem/', '/student-programmes/'],
  // Page addresses from the previous gyanpro.com site, so old links and search results still work
  ['/amateur-scientist/', '/parents/amateur-scientist/'],
  ['/atl-innovation-labs/', '/labs/atal-tinkering-lab/'],
  ['/tinkering-atl-labs/', '/labs/atal-tinkering-lab/'],
  ['/robotics-coding-ai/', '/labs/robotics-coding-ai/'],
  ['/science-math-labs/', '/labs/science-mathematics/'],
  ['/science-mathematics-labs/', '/labs/science-mathematics/'],
  ['/stem-labs-infrastructure/', '/labs/'],
  ['/stem-education-solutions/', '/schools-trusts/'],
  ['/solutions/', '/schools-trusts/'],
  ['/school-transformation-programmes/', '/school-transformation/'],
  ['/government-aim/', '/government-schools/'],
  ['/government-school-programmes/', '/government-schools/'],
  ['/csr-ngos/', '/corporate-institutional-partnerships/'],
  ['/csr-stem-programmes/', '/corporate-institutional-partnerships/'],
  ['/teacher-training-capacity-building/', '/teacher-training/'],
  ['/stem-curriculum-learning-content/', '/teaching-aids/'],
  ['/student-stem-programmes/', '/student-programmes/'],
  ['/science-festivals/', '/science-shows/'],
  ['/science-stem-parks/', '/science-parks/'],
  ['/catalogue-oem/', '/resellers-custom-manufacturing/'],
  ['/case-studies/', '/projects-case-studies/'],
  ['/proof-impact/', '/impact-reach/'],
  ['/locations/', '/our-presence/'],
  ['/content/', '/knowledge-centre/'],
  ['/content-manager/', '/'],
  ['/editor-login/', '/'],
  ['/blog/planning-a-school-science-lab/', '/labs/'],
  ['/blog/questions-before-building-a-science-park/', '/science-parks/'],
  ['/blog/why-hands-on-science-learning/', '/blog/'],
  ['/blog/build-and-test-a-paper-helicopter/', '/blog/'],
  ['/blog/make-a-rainbow-with-water-and-a-mirror/', '/blog/'],
  ['/knowledge-centre/planning-a-school-science-lab/', '/labs/'],
  ['/knowledge-centre/questions-before-building-a-science-park/', '/science-parks/'],
  ['/knowledge-centre/why-hands-on-science-learning/', '/blog/'],
  ['/knowledge-centre/build-and-test-a-paper-helicopter/', '/blog/'],
  ['/knowledge-centre/make-a-rainbow-with-water-and-a-mirror/', '/blog/'],
];

// Printed QR codes at the science parks: [path, video, status]. The addresses are on physical labels, so never remove or rename one.
export const QR_REDIRECTS = Object.entries(JSON.parse(fs.readFileSync(new URL('./qr-redirects.json', import.meta.url), 'utf8')))
  .map(([from, [to, status]]) => [from, to, status]);
