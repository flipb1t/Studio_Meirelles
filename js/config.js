/* ════════════════════════════════════════════════════════════════════════════
   CONFIG — Studio Meirelles
   Links, cores, capítulos da história e textos dinâmicos. Para trocar copy,
   links ou ritmo da animação, normalmente basta mexer aqui.
   Marcação nos títulos:  *palavra* = destaque rosa   ·   \n = quebra de linha
   ════════════════════════════════════════════════════════════════════════════ */
window.CONFIG = {
  brand: { name: 'Studio Meirelles', handle: 'studiomeirelles.mkt' },

  links: {
    whatsapp:   'https://wa.me/message/B4YB2CUNF36XF1',
    social:     'https://form.jotform.com/233263297472057',   // formulário gestão de redes (saúde)
    identidade: 'https://form.jotform.com/233263203740648'    // formulário identidade visual
  },

  colors: { bg: '#0E0C13', surface: '#17141F', ink: '#F6F3FA', muted: '#A9A2B9',
            accent: '#FF4FA3', magenta: '#E0479E', accent2: '#8B5CF6', paper: '#FFFFFF' },

  /* A HISTÓRIA ───────────────────────────────────────────────────────────────
     Modo 'procedural': cena desenhada em canvas com os recortes da Dani.
     Se um dia houver vídeo, troque para 'frames' (ver README) sem mexer no resto. */
  sequence: {
    mode: 'procedural',
    scrollLength: 460,          // altura da seção em vh (mais = animação mais lenta)
    smoothing: 0.13,            // 0.05 = bem macio · 1 = sem suavização
    frames: { path: 'assets/frames/desktop/frame_####.webp', count: 240, start: 1,
              mobilePath: 'assets/frames/mobile/frame_####.webp', mobileCount: 240 },
    images: {
      portrait: 'assets/img/dani-retrato.webp',   // abre a história e vira o avatar
      portraitFace: { x: .55, y: .25, w: .36 },   // centro e largura do rosto (fração da imagem)
      smile:    'assets/img/dani-sorriso.webp',   // sai do celular no final
      feed: ['assets/img/feed-1.webp','assets/img/feed-2.webp','assets/img/feed-3.webp',
             'assets/img/feed-4.webp','assets/img/feed-5.webp','assets/img/feed-6.webp',
             'assets/img/feed-7.webp','assets/img/feed-8.webp','assets/img/feed-9.webp']
    },
    // perfil desenhado no celular (números de 02/12/2026; atualize quando quiser)
    profile: { posts: '64', followers: '505', following: '271' },
    formats: ['reels', 'carrossel', 'stories', 'bio', 'destaques', 'tráfego'],
    highlights: ['Resultados', 'Serviços', 'Sobre', 'Dicas'],
    notifications: [
      { icon: 'heart',  text: '7,6 mil curtidas' },
      { icon: 'user',   text: '+895 seguidores' },
      { icon: 'play',   text: '225 mil visualizações' },
      { icon: 'chat',   text: 'Gente, tá cheio de pedido de consulta' }
    ]
  },

  // textos fixos desenhados dentro do canvas (formats, highlights e notifications ficam em sequence)
  scene: { posts: 'posts', followers: 'seguidores', following: 'seguindo',
           bio: ['studio meirelles | social media & design', '+ de 4 anos criando estratégias digitais', 'Design | Social media | Tráfego pago'],
           follow: 'Seguir', message: 'Enviar mensagem', bigWord1: 'social', bigWord2: 'media' },

  chapters: [
    { at: [0.00, 0.15], align: 'left', hero: true,
      kicker: 'Studio Meirelles · social media & design',
      title: 'Você não estudou anos pra ser sua *social media.*',
      text: 'Eu entro com estratégia, criação e execução. Você entra com o que ninguém mais tem: sua essência.',
      cta: { label: 'Quero conversar', href: 'whatsapp' }, link: { label: 'Como funciona', href: '#processo' } },
    { at: [0.20, 0.35], align: 'right', numeral: '1',
      kicker: 'Etapa 01 —', title: 'Primeiro, eu\nte *escuto.*',
      text: 'Alinhamento de expectativas e imersão: quem você é, como atende, qual paciente quer atrair e o que te diferencia.' },
    { at: [0.37, 0.52], align: 'left', numeral: '2',
      kicker: 'Etapa 02 —', title: 'Cada formato\ntem *função.*',
      text: 'Reels atraem, carrosséis educam, stories vendem, a bio identifica. Nada de post aleatório.' },
    { at: [0.54, 0.69], align: 'right', numeral: '3',
      kicker: 'Etapa 03 —', title: 'Com a sua\n*essência.*',
      text: 'Conteúdo que faz o paciente certo parar, se identificar e pensar: é com essa profissional que eu quero me consultar.' },
    { at: [0.71, 1.00], align: 'left', numeral: '4', last: true,
      kicker: 'Etapa 04 —', title: 'E aí o paciente\n*te encontra.*',
      text: 'Não porque o outro é melhor que você. Porque agora quem aparece é você.',
      cta: { label: 'Quero aparecer', href: 'whatsapp' }, link: { label: 'Ver resultados', href: '#resultados' } }
  ],

  marquee: {
    a: ['Estratégia antes de viral', 'Estética chama atenção, conteúdo converte', 'Sua secretária não é sua social media', 'Curtida não paga boleto', 'Design também vende'],
    b: ['Gestão de redes', 'Identidade visual', 'Design para social media', 'Tráfego pago', 'Captação presencial', 'Brasil + EUA']
  },

  services: [
    { tag: 'Carro-chefe', title: 'Gestão de redes sociais', desc: 'Estratégia, criação e execução de reels, carrosséis e stories.', color: 'accent', icon: 'grid' },
    { tag: 'Marca', title: 'Identidade visual', desc: 'Marca do zero ou redesign, com briefing e reuniões de alinhamento.', color: 'paper', icon: 'pen' },
    { tag: 'Peças', title: 'Design para social media', desc: 'Carrosséis e peças que comunicam antes do texto.', color: 'accent2', icon: 'layers' },
    { tag: 'Anúncios', title: 'Tráfego pago', desc: 'Meta Ads e Google Ads levando o conteúdo certo a quem procura você.', color: 'surface', icon: 'target' },
    { tag: 'Presencial', title: 'Captação e story maker', desc: 'Gravação e stories no seu consultório ou evento.', color: 'magenta', icon: 'camera' },
    { tag: 'Base de tudo', title: 'Planejamento estratégico', desc: 'Posicionamento, público, concorrentes e linha editorial antes do primeiro post.', color: 'ink', icon: 'compass' }
  ]
};
