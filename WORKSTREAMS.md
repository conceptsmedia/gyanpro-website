# Parallel workstreams

Each group edits only its own `src/pages/...` folders and one `assets/css/pages/<group>.css`.
Client brief (call, 21 Dec): keep the draft's copy, add infographics and animation, replace repeated generic
templates with page-specific content. No prices. No invented numbers, client names or awards.

## 1. Labs (20 pages) - `assets/css/pages/labs.css`
labs/, labs/packages, labs/furniture, school-transformation, smart-classrooms, labs/science-mathematics,
labs/science, labs/composite-science, labs/physics, labs/chemistry, labs/biology, labs/mathematics,
labs/composite-mathematics, labs/ncert-science-maths, labs/karnataka-science-maths, labs/stem,
labs/robotics-coding-ai, labs/ai, labs/tinkering, labs/atal-tinkering-lab
- Every lab page shows the same 4-step setup process (use `.steps`): Visit & plan, Design & furnish, Supply & install, Train & support.
- Highlight equipment counts already in the copy as infographics (`.statgrid` + `data-count`, e.g. "700+ items").
- Make the real differences clear (e.g. STEM Lab vs Tinkering Lab vs Composite Lab), not a generic "lab A / lab B".
- Content reference: labkafe.com, ncert-kits.in.

## 2. Skill education (10 pages) - `assets/css/pages/skill.css`
labs/skill-lab, labs/skill-lab/programme, labs/composite-skill-lab (+ setup, room-planning, equipment, sectors),
kaushal-bodh (+ projects, implementation)
- Show the CBSE room options (600 sq ft single lab or two 400 sq ft labs) and the class-wise Kaushal Bodh journey as infographics.
- Content reference: cognospace.in.

## 3. Learning & STEM spaces (14 pages) - `assets/css/pages/learning.css`
schools-trusts, proscientia, teaching-aids, teaching-aids/working-models, teacher-training, student-programmes,
science-shows, stem-spaces, stem-spaces/astronomy-programmes, science-parks, science-parks/exhibits,
science-galleries-museums, planetariums, observatories
- **Proscientia is the client's priority:** a standout page with brochure-style infographics on how it helps students,
  parents and school management, what is in the kit, and curriculum alignment (Grades 1-10).
- science-shows is now "Science shows & demonstrations". Make it lively, in the scienceutsav.com style.
- Content references: scienceutsav.com, thescienceexhibit.com, fulldome.pro, leoplanetaria.in, moderntelescopes.net.

## 4. CSR, parents, company & blog (16 pages + new blog) - `assets/css/pages/company.css`
corporate-institutional-partnerships, csr/project-design, csr/assessment, csr/employee-engagement,
government-schools, projects-case-studies (+ gujarat-charusat-stem-labs), impact-reach, parents,
parents/amateur-scientist, about, our-presence, careers, knowledge-centre, resources,
resellers-custom-manufacturing, NEW blog/ (index + a few starter posts; nav and footer already link /blog/)
- CSR: show the partnership process as steps. Content reference: stemlearning.in.
- Parents: lead with the Amateur Scientist kit (`/assets/img/kit.png`, ages 6+).

## Done by the foundation (do not redo)
Homepage, header and menu, footer, CTA band, WhatsApp button, contact form (Netlify form `enquiry`), thank-you, 404,
removal of Early childhood STEM (redirects to /student-programmes/).
