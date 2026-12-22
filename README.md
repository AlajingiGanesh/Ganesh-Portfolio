# Alajingi Ganesh — Developer Portfolio

A responsive personal portfolio hosted with GitHub Pages. Built with HTML, CSS and vanilla JavaScript; no React build step or paid hosting is required.

## Updated features
- 6.5-second aurora intro with a glowing, glitch-ignition name effect (shortened for reduced-motion preferences) and a responsive dark design.
- Desktop navigation and a circular mobile/tablet menu that supports swipe-to-section navigation.
- About, skills, projects, internships, leadership, education, certificates and contact sections.
- Skill groups start collapsed and expand one at a time; resume and certificate PDF viewers include a phone-friendly direct-open fallback.
- Cherry portfolio assistant with profile, project, internship and social-link answers, plus a localized 3-second smoke entrance and thank-you close.
- Leadership, campus and sports achievements combined in one ordered section.
- Education cards that open a notebook with a short introduction and one memory photo per page.
- Notebook-style details for the newer portfolio projects, alongside the existing project writeups.
- Certificate cards for CodSoft AI Internship, AWS Cloud Practitioner Essentials, TCS MasterCraft DataPlus, EY Technology Risk and Deloitte Data Analytics.
- Freshers' Party Night Challenge – Google Student Ambassador Program 2026 certificate displayed under Activities & Achievements.
- Internship cards link to the IStudio e-commerce demo and all three CodSoft project demos.
- WhatsApp contact form with required name, email and message fields; email compose link is also available.

## Run locally
Open `index.html` directly or use VS Code Live Server.

## Optional personalization
- Add a personal LeetCode profile URL to `resumeData.contact.leetcode` in `script.js`.
- Update the internship demo links in `index.html` if their hosted URLs change.

## Contact form behaviour
The form opens WhatsApp with a pre-filled message to +91 73307 67553. The separate email link opens a draft addressed to ganeshalajingi123@gmail.com. Automatic email sending would require a backend or email service.

## Deployment
Commit and push the portfolio files to the existing GitHub Pages repository. No React, npm install, or paid hosting is required.
PDFs linked from the static site must be regular Git files rather than Git LFS pointers so GitHub Pages can serve the document bytes.
