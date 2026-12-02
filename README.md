# Studio Meirelles — site scroll-story

Site de uma página no padrão do `scroll-story-template.html`: um único plano em canvas guiado pela rolagem, com capítulos que entram e saem dos lados, e depois as seções da marca.

**Stack:** HTML + CSS + JavaScript puro (sem build). Abre com duplo clique no `index.html` e sobe em qualquer hospedagem estática (Vercel, Netlify, GitHub Pages, Hostinger).

```bash
npm run dev        # servidor local em http://localhost:3000 (usa npx serve)
```

## Estrutura

```
index.html            conteúdo das seções (SEO e leitura sem JS)
css/style.css         visual (paleta do dossiê, tipografia, responsivo)
js/config.js          ← EDITE AQUI: links, capítulos da história, serviços, portfólio, stickers
js/scene.js           cena do canvas (Dani → avatar → feed → Dani saindo da tela)
js/main.js            motor: rolagem, contadores, parallax, galeria horizontal
assets/img/           recortes da Dani (sem fundo), stickers com borda branca, tiles do feed, telão, og.jpg
assets/fonts/         Inter Tight, Inter e Caveat (auto-hospedadas, licença OFL)
```

## A história (o "roteiro de um plano")

| Rolagem | O que acontece no canvas | Capítulo |
|---|---|---|
| 0–15% | Dani (recorte) num disco rosa, com peças de conteúdo soltas orbitando e "social media" vazado ao fundo | Você não estudou anos pra ser sua social media |
| 20–35% | A Dani encolhe e vira o avatar do perfil; o contorno do celular se desenha | Primeiro, eu te escuto |
| 37–52% | As peças viram o grid do feed (fotos dela); formatos (reels, carrossel, stories…) se organizam em volta | Cada formato tem função |
| 54–69% | Anel de stories, destaques preenchidos e corações subindo | Com a sua essência |
| 71–100% | Notificações pipocam e a Dani sai da tela do celular | E aí o paciente te encontra |

## Imagens tratadas

| Arquivo | Origem | Tratamento |
|---|---|---|
| `dani-retrato.webp` / `dani-sorriso.webp` | fotos ruivas em estúdio | fundo removido; usadas na história e no "Sobre" |
| `dani-verdades.webp` | post "Verdades Tóxicas" | texto removido (inpainting) + fundo removido, cortado no peito |
| `dani-evento-*.webp`, `dani-bone.webp` | fotos do Conexão Social Media 2026 | fundo removido; letra do letreiro apagada no recorte de corpo inteiro |
| `*-sticker.webp` | todos os recortes | borda branca de "recorte" (padrão visual da marca) |
| `telao-smceo.webp` | foto do telão SMCEO 100K | perspectiva corrigida e moiré suavizado |
| `feed-1…9.webp` | fotos originais | quadrados para o grid do celular |

## Se quiser trocar o canvas por vídeo (modo `frames`)

Prompt para Veo / Kling / Sora / Runway (gere uma versão 16:9 e uma 9:16, objeto menor e centralizado):

```
Hyper-realistic premium commercial for Studio Meirelles, a boutique social media and
design studio for healthcare professionals. ONE continuous shot, locked-off stationary
camera, no cuts, no zoom, no camera movement, 9 seconds, 16:9.
Background: seamless deep near-black studio backdrop (#0E0C13), perfectly even, soft
violet glow behind the subject, no props, no horizon line.
Sequence, in order, smooth and unhurried:
(1) a modern smartphone lies dark, standing upright and centered, screen off, holds ~1s;
(2) glossy pink and violet tiles, white paper labels and small 3D heart and play icons
float in from above and orbit the phone;
(3) the pieces slide into the screen and snap into a 3x3 photo grid, the screen lights up;
(4) a gradient pink-violet story ring appears around a round profile photo, small pink
hearts rise from the grid;
(5) white notification bubbles pop out from the sides of the phone;
(6) final state: the glowing phone with the complete feed, notifications floating
around it, holds still for the last second.
Lighting: cinematic soft key light from upper left, magenta rim light, realistic
reflections on the glass, soft contact shadow.
Framing: subject centered with generous negative space on both sides, never touching
frame edges, sharp focus the entire time.
Style: premium commercial, ultra-detailed, color grade in near-black, hot pink #FF4FA3,
magenta #E0479E and violet #8B5CF6.
Avoid: readable text, logos, watermarks, people, hands, cuts, flicker, background color
shifts, camera shake, morphing artifacts.
```

Converter em frames:

```bash
mkdir -p assets/frames/desktop assets/frames/mobile
ffmpeg -i hero-16x9.mp4 -vf "fps=30,scale=1920:-2" -c:v libwebp -quality 78 assets/frames/desktop/frame_%04d.webp
ffmpeg -i hero-9x16.mp4 -vf "fps=30,scale=900:-2"  -c:v libwebp -quality 75 assets/frames/mobile/frame_%04d.webp
ls assets/frames/desktop | wc -l     # esse número vai em sequence.frames.count
```

Depois, em `js/config.js`: `sequence.mode: 'frames'`.

## Pendências com a Dani (do dossiê)

- **Autorização das clientes** para os números da seção Resultados. No site estão sem nome de cliente.
- Logo em vetor e cores oficiais (as cores atuais foram estimadas do Instagram).
- Fotos em alta resolução (as do Instagram são comprimidas).
- Confirmar nicho: o site fala principalmente com médicas e profissionais da saúde.
- Preços/pacotes (o FAQ não mostra valores), e-mail e CNPJ para o rodapé, domínio.
- O dado "80% dos pacientes pesquisam antes de agendar" **não foi usado** porque não tem fonte.
