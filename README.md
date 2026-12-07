# El Pessebre dels Secrets

Amic invisible amb el Caganer de l'Estelat de narrador. Cadascú és una figura del pessebre i tria a cegues una altra figura: qui s'hi amaga és a qui fa el regal.

- `index.html` + `app.js`: l'app (PWA instal·lable amb avisos).
- `demo.html`: simulació amb dos mòbils i 4 robots (`sim.js`).
- `story.js`: figures, preguntes, ordres secretes i putades.
- Dades a Supabase (taules `pes_*`, accés només per funcions `pes_*`); avisos amb la funció `pes-push`.
- Figures (`fig/`) generades amb ChatGPT sobre fons verd i retallades.